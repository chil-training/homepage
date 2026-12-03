// Flat status pill used for completion and certificate markers. Tone classes
// are written out in full so Tailwind's scanner picks them up.
const tones = {
  watched: "border-uol-teal bg-white text-uol-dark-green",
  certificate: "border-uol-blue bg-white text-uol-blue",
  muted: "border-uol-stone bg-white text-uol-charcoal",
};

export default function Pill({ tone = "watched", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.15em] ${
        tones[tone] ?? tones.watched
      }`}
    >
      {tone === "watched" && (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="h-3 w-3"
        >
          <path d="M4 10.5 8 14.5 16 5.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {children}
    </span>
  );
}
