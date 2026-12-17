import EdiForm from "../components/EdiForm";
import { canRateTheme } from "../utils/progress";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { db } from "../firebase_config";
import { formatDay, timeOf } from "../utils/dates";

const Certificate = () => {
    const router = useRouter();
    const themeId = router.query.themeId;

    const { user, userMeta } = useContext(AuthContext);
    const { progress, loading } = useContext(ProgressContext);
    const [guideTitles, setGuideTitles] = useState({});

    // Guide titles live on the theme's guides; progress keeps a copy so the
    // list still works if a guide is renamed or removed later.
    useEffect(() => {
        if (typeof themeId !== "string" || !db) return undefined;

        let cancelled = false;
        getDocs(collection(db, "themes", themeId, "guides"))
            .then((snapshot) => {
                if (cancelled) return;
                setGuideTitles(Object.fromEntries(snapshot.docs.map((guideDoc) => [guideDoc.id, guideDoc.data().title || ""])));
            })
            .catch((error) => console.error("Unable to load theme guides:", error));

        return () => {
            cancelled = true;
        };
    }, [themeId]);

    if (!user) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-28">
                <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to view your certificate.</p>
            </div>
        );
    }

    if (!userMeta || loading) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-28">
                <p className="text-uol-charcoal">Loading...</p>
            </div>
        );
    }

    const themeProgress = typeof themeId === "string" ? progress[themeId] : null;
    const certificate = themeProgress?.certificate;

    if (!certificate && canRateTheme(themeProgress)) {
        return <main className="mx-auto max-w-3xl px-4 py-28"><EdiForm /></main>;
    }

    if (!certificate) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-28">
                <h1 className="text-3xl font-bold text-uol-blue">Certificate not found</h1>
                <p className="mt-4 max-w-2xl text-uol-charcoal">
                    This certificate isn’t on your account yet. Complete at least three videos in a theme to earn one.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link href="/certificates/" className="bg-uol-yellow px-5 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep">
                        View your certificates
                    </Link>
                    <Link href="/training/" className="border border-uol-stone px-5 py-3 font-semibold text-uol-charcoal transition-colors hover:border-uol-charcoal">
                        Go to my training
                    </Link>
                </div>
            </div>
        );
    }

    const learnerName = userMeta.nickname || user.displayName || user.email;
    const reference = `CHIL-${String(themeId).toUpperCase()}-${user.uid.slice(0, 6).toUpperCase()}`;

    const watchedVideos = Object.entries(themeProgress.guides ?? {})
        .map(([guideId, entry]) => ({
            guideId,
            title: guideTitles[guideId] || entry?.title || guideId,
            watchedAt: entry?.watchedAt,
        }))
        .sort((a, b) => timeOf(a.watchedAt) - timeOf(b.watchedAt));

    return (
        <div className="mx-auto max-w-4xl px-4 py-28 print:py-0">
            <div className="border-4 border-uol-blue bg-white p-8 text-center sm:p-14">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-uol-blue">
                    Civic Health Innovation Labs
                </p>
                <div className="mx-auto mt-6 h-1 w-24 bg-uol-yellow" />

                <h1 className="mt-8 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">
                    Certificate of completion
                </h1>

                <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-uol-grey">Awarded to</p>
                <p className="mt-2 text-3xl font-bold text-uol-blue sm:text-4xl">{learnerName}</p>

                <p className="mt-8 text-lg leading-relaxed text-uol-charcoal">
                    for completing the training theme
                </p>
                <p className="mt-2 text-2xl font-semibold leading-tight text-uol-blue">{certificate.themeTitle}</p>

                {watchedVideos.length > 0 && (
                    <div className="mt-10">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-grey">Videos completed</p>
                        <ul className="mx-auto mt-4 max-w-xl space-y-2">
                            {watchedVideos.map((video) => (
                                <li key={video.guideId} className="text-sm text-uol-charcoal">
                                    {video.title}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-uol-stone pt-6 sm:grid-cols-3">
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-uol-grey">Issued</dt>
                        <dd className="mt-1 text-sm text-uol-charcoal">{formatDay(certificate.issuedAt)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-uol-grey">Theme rating</dt>
                        <dd className="mt-1 text-sm text-uol-charcoal">
                            {themeProgress.rating ? `${themeProgress.rating} / 5` : "Not rated"}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-uol-grey">Reference</dt>
                        <dd className="mt-1 break-all font-mono text-xs text-uol-charcoal">{reference}</dd>
                    </div>
                </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 print:hidden">
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="bg-uol-yellow px-5 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep"
                >
                    Print or save as PDF
                </button>
                <Link
                    href="/certificates/"
                    className="border border-uol-stone px-5 py-3 font-semibold text-uol-charcoal transition-colors hover:border-uol-charcoal"
                >
                    Back to certificates
                </Link>
            </div>
        </div>
    );
};

export default Certificate;
