import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Timestamp,
  collection,
  doc,
  getDocs,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { AuthContext } from "./AuthContext";
import { db } from "../firebase_config";
import { CERTIFICATE_THRESHOLD, canRateTheme, pendingCertificates } from "../utils/progress";
import { completeEdi } from "../utils/edi";

// Training activity (`users/{uid}/progress/{themeId}`) changes from more than
// one page — guide plays, theme ratings and the account menu all read it — so
// it is loaded once here and shared, like AuthContext above it.
export const ProgressContext = createContext({
  progress: {},
  loading: false,
  recordGuideWatched: async () => {},
  rateTheme: async () => {},
});

export function ProgressProvider({ children }) {
  const { user } = useContext(AuthContext);
  return <LearnerProgress key={user?.uid} user={user}>{children}</LearnerProgress>;
}

function LearnerProgress({ user, children }) {
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || !db) {
      setProgress({});
      return undefined;
    }

    let cancelled = false;
    setLoading(true);

    getDocs(collection(db, "users", user.uid, "progress"))
      .then((snapshot) => {
        if (cancelled) return;
        setProgress(Object.fromEntries(snapshot.docs.map((themeDoc) => [themeDoc.id, themeDoc.data()])));
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Unable to load training progress:", error);
        setProgress({});
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Keep video and rating writes independent of the EDI check. Reconcile
  // eligible themes on login, threshold changes and successful profile saves.
  const pending = JSON.stringify(pendingCertificates(progress));
  const [revision, setRevision] = useState(0);
  const [certificateStatus, setCertificateStatus] = useState("checking");
  function refreshCertificates() {
    setCertificateStatus("checking");
    setRevision(n => n + 1);
  }

  useEffect(() => {
    if (!user || pending === "[]") return;
    let active = true;
    async function issueCertificates() {
      const response = await getDocFromServer(doc(db, "edi", user.uid));
      if (!active) return;
      if (!completeEdi(response.data())) {
        setCertificateStatus("missing");
        return;
      }
      const issued = await Promise.all(JSON.parse(pending).map(async id => {
        const ref = doc(db, "users", user.uid, "progress", id);
        // Concurrent tabs must preserve the original issue date.
        const certificate = await runTransaction(db, async transaction => {
          const data = (await transaction.get(ref)).data();
          if (data?.certificate) return data.certificate;
          if (!canRateTheme(data)) throw new Error("Progress changed");
          const themeTitle = data.themeTitle || id;
          transaction.update(ref, { certificate: { themeTitle, issuedAt: serverTimestamp() } });
          return { themeTitle, issuedAt: Timestamp.now() };
        });
        return [id, certificate];
      }));
      if (!active) return;
      setProgress(previous => {
        const next = { ...previous };
        for (const [id, certificate] of issued) next[id] = { ...next[id], certificate };
        return next;
      });
    }
    issueCertificates().catch(() => {
      if (active) setCertificateStatus("error");
    });
    return () => { active = false; };
  }, [user, pending, revision]);

  const recordGuideWatched = useCallback(async (themeId, guideId, themeTitle, guideTitle) => {
    if (!user || !db || !themeId || !guideId) return;

    const existing = progress[themeId];
    if (existing?.guides?.[guideId]) return;

    const watchedAt = Timestamp.now();
    const watchedEntry = { watchedAt, title: guideTitle || "" };
    await setDoc(
      doc(db, "users", user.uid, "progress", themeId),
      {
        guides: { [guideId]: { watchedAt: serverTimestamp(), title: watchedEntry.title } },
        updatedAt: serverTimestamp(),
        themeTitle: themeTitle || themeId,
      },
      { merge: true }
    );

    setProgress((prev) => {
      const themeProgress = prev[themeId] ?? {};
      return {
        ...prev,
        [themeId]: {
          ...themeProgress,
          guides: { ...(themeProgress.guides ?? {}), [guideId]: watchedEntry },
        },
      };
    });
  }, [user, progress]);

  const rateTheme = useCallback(async (themeId, rating, themeTitle) => {
    if (!user || !db || !themeId) return;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Choose a rating between 1 and 5.");
    }
    if (!canRateTheme(progress[themeId])) {
      throw new Error(`Complete ${CERTIFICATE_THRESHOLD} videos before rating this theme.`);
    }

    const ratedAt = Timestamp.now();
    await setDoc(
      doc(db, "users", user.uid, "progress", themeId),
      {
        rating,
        ratedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        themeTitle: themeTitle || themeId,
      },
      { merge: true }
    );

    setProgress((prev) => ({
      ...prev,
      [themeId]: {
        ...(prev[themeId] ?? {}),
        rating,
        ratedAt,
      },
    }));
  }, [user, progress]);

  return (
    <ProgressContext.Provider value={{ progress, loading, certificateStatus, refreshCertificates, recordGuideWatched, rateTheme }}>
      {children}
    </ProgressContext.Provider>
  );
}
