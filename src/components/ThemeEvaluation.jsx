import { useContext, useState } from "react";
import Link from "next/link";
import { ProgressContext } from "../context/ProgressContext";
import {
  CERTIFICATE_THRESHOLD,
  canRateTheme,
  countWatchedGuides,
  hasCertificate,
} from "../utils/progress";
import Pill from "./Pill";

const Star = ({ filled }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    fill="currentColor"
    className={`h-6 w-6 ${filled ? "text-uol-blue" : "text-uol-stone"}`}
  >
    <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9L10 15l-5.2 2.8 1-5.9L1.5 7.7l5.9-.9L10 1.5z" />
  </svg>
);

// Progress bar, theme evaluation and certificate link shown below a theme's
// guides. Evaluation opens at CERTIFICATE_THRESHOLD watched videos; the
// certificate is issued when that threshold is crossed.
export default function ThemeEvaluation({ themeId, themeTitle }) {
  const { progress, loading, rateTheme } = useContext(ProgressContext);
  const [hovered, setHovered] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const themeProgress = progress[themeId];
  const watchedCount = countWatchedGuides(themeProgress);
  const certificate = hasCertificate(themeProgress);
  const rating = themeProgress?.rating ?? 0;
  const unlocked = canRateTheme(themeProgress);
  const remaining = Math.max(CERTIFICATE_THRESHOLD - watchedCount, 0);
  const percent = Math.min(100, (watchedCount / CERTIFICATE_THRESHOLD) * 100);

  const handleRate = async (value) => {
    setError(null);
    setSaving(true);
    try {
      await rateTheme(themeId, value, themeTitle);
    } catch (rateError) {
      console.error("Unable to save theme rating:", rateError);
      setError("We couldn't save your rating. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="mb-12 border border-uol-stone bg-uol-mist p-6 sm:p-8">
        <p className="text-sm text-uol-grey">Checking your progress...</p>
      </section>
    );
  }

  return (
    <section className="mb-12 border border-uol-stone bg-uol-mist p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Your progress</p>
          <p className="mt-2 text-lg font-semibold text-uol-blue">
            {Math.min(watchedCount, CERTIFICATE_THRESHOLD)} of {CERTIFICATE_THRESHOLD} videos completed
          </p>
        </div>
        {certificate && <Pill tone="certificate">Certificate issued</Pill>}
      </div>

      <div
        className="mt-4 h-1.5 w-full bg-uol-stone"
        role="progressbar"
        aria-label="Videos completed"
        aria-valuemin={0}
        aria-valuemax={CERTIFICATE_THRESHOLD}
        aria-valuenow={Math.min(watchedCount, CERTIFICATE_THRESHOLD)}
      >
        <div className="h-full bg-uol-blue" style={{ width: `${percent}%` }} />
      </div>

      {(unlocked || certificate) ? (
        <div className="mt-6 border-t border-uol-stone pt-5">
          <p className="text-sm font-semibold text-uol-charcoal">
            {rating > 0 ? "Your rating" : "Rate this theme"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1" onMouseLeave={() => setHovered(0)}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`Rate ${value} out of 5`}
                aria-pressed={rating === value}
                disabled={saving}
                onMouseEnter={() => setHovered(value)}
                onFocus={() => setHovered(value)}
                onBlur={() => setHovered(0)}
                onClick={() => handleRate(value)}
                className="p-1 transition-opacity disabled:opacity-50"
              >
                <Star filled={value <= (hovered || rating)} />
              </button>
            ))}
            {rating > 0 && <span className="ml-2 text-sm font-semibold text-uol-blue">{rating} / 5</span>}
          </div>
          {saving && <p className="mt-3 text-sm text-uol-grey">Saving...</p>}
          {certificate ? (
            <Link
              href={`/certificate?themeId=${themeId}`}
              className="mt-4 inline-flex bg-uol-yellow px-4 py-2 text-sm font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep"
            >
              View your certificate
            </Link>
          ) : (
            <p className="mt-3 text-sm text-uol-charcoal">
              Your feedback helps us improve this theme.
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 border-l-4 border-uol-pink bg-white px-4 py-2 text-sm text-uol-burgundy">
              {error}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-6 border-t border-uol-stone pt-5 text-sm text-uol-charcoal">
          Complete {remaining} more {remaining === 1 ? "video" : "videos"} to unlock the theme evaluation and certificate.
        </p>
      )}
    </section>
  );
}
