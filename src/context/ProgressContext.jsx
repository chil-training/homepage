import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Timestamp,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { AuthContext } from "./AuthContext";
import { db } from "../firebase_config";
import { CERTIFICATE_THRESHOLD, canRateTheme, countWatchedGuides } from "../utils/progress";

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

  // Called from the player's `onEnd` event. Writes only the one guide key and
  // merges, so finishing another guide never re-sends the whole map. Crossing
  // CERTIFICATE_THRESHOLD issues the certificate in the same write.
  const recordGuideWatched = useCallback(async (themeId, guideId, themeTitle, guideTitle) => {
    if (!user || !db || !themeId || !guideId) return;

    const existing = progress[themeId];
    if (existing?.guides?.[guideId]) return;

    const watchedAt = Timestamp.now();
    const watchedEntry = { watchedAt, title: guideTitle || "" };
    const earnsCertificate = !existing?.certificate &&
      countWatchedGuides(existing) + 1 >= CERTIFICATE_THRESHOLD;
    const certificate = existing?.certificate ??
      (earnsCertificate ? { issuedAt: watchedAt, themeTitle: themeTitle || themeId } : null);

    await setDoc(
      doc(db, "users", user.uid, "progress", themeId),
      {
        guides: { [guideId]: { watchedAt: serverTimestamp(), title: watchedEntry.title } },
        updatedAt: serverTimestamp(),
        ...(earnsCertificate
          ? { certificate: { issuedAt: serverTimestamp(), themeTitle: certificate.themeTitle } }
          : {}),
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
          ...(certificate ? { certificate: themeProgress.certificate ?? certificate } : {}),
        },
      };
    });
  }, [user, progress]);

  // Rating is optional feedback, unlocked by the same threshold. If a learner
  // reached the threshold before certificates existed, rating also backfills
  // the certificate.
  const rateTheme = useCallback(async (themeId, rating, themeTitle) => {
    if (!user || !db || !themeId) return;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Choose a rating between 1 and 5.");
    }
    if (!canRateTheme(progress[themeId])) {
      throw new Error(`Complete ${CERTIFICATE_THRESHOLD} videos before rating this theme.`);
    }

    const existingCertificate = progress[themeId]?.certificate;
    const ratedAt = Timestamp.now();
    const certificate = existingCertificate ?? {
      issuedAt: ratedAt,
      themeTitle: themeTitle || themeId,
    };

    await setDoc(
      doc(db, "users", user.uid, "progress", themeId),
      {
        rating,
        ratedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        // Re-rating updates the score but must not re-date the certificate.
        ...(existingCertificate
          ? {}
          : { certificate: { issuedAt: serverTimestamp(), themeTitle: certificate.themeTitle } }),
      },
      { merge: true }
    );

    setProgress((prev) => ({
      ...prev,
      [themeId]: {
        ...(prev[themeId] ?? {}),
        rating,
        ratedAt,
        certificate: prev[themeId]?.certificate ?? certificate,
      },
    }));
  }, [user, progress]);

  return (
    <ProgressContext.Provider value={{ progress, loading, recordGuideWatched, rateTheme }}>
      {children}
    </ProgressContext.Provider>
  );
}
