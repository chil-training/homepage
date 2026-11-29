import Link from "next/link";
import { useMemo, useState } from "react";
import { formatDate } from "../utils/dates";

export default function UpcomingEvents({ initialEvents }) {
  // Events are static (src/data/events.js) and passed straight through — no
  // client refetch needed.
  const events = useMemo(() => (initialEvents || []).filter((event) => !event.isPast), [initialEvents]);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeEvent = events[activeIndex] || events[0];

  if (!activeEvent) {
    return <p className="text-uol-charcoal">New CHIL events will be announced here shortly.</p>;
  }

  const previous = () => setActiveIndex((index) => (index - 1 + events.length) % events.length);
  const next = () => setActiveIndex((index) => (index + 1) % events.length);

  return (
    <div className="border-x border-b border-uol-stone bg-white">
      <div className="border-t-4 border-t-uol-yellow p-6 md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-uol-blue">{activeEvent.eventType || "CHIL event"}</p>
        <h3 className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-uol-blue md:text-4xl">
          <Link href={`/events/${activeEvent.id}`} className="hover:underline">{activeEvent.title}</Link>
        </h3>
        {activeEvent.description && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-uol-charcoal">{activeEvent.description}</p>}
        <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
          <div className="border-t border-uol-stone pt-3">
            <dt className="font-semibold uppercase tracking-wide text-uol-charcoal">When</dt>
            <dd className="mt-1 text-uol-ink">{formatDate(activeEvent.startAt)}</dd>
          </div>
          <div className="border-t border-uol-stone pt-3">
            <dt className="font-semibold uppercase tracking-wide text-uol-charcoal">Where</dt>
            <dd className="mt-1 text-uol-ink">{activeEvent.location || "Location to be confirmed"}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <Link href={`/events/${activeEvent.id}`} className="inline-flex bg-uol-blue px-5 py-3 font-semibold text-white transition-colors hover:bg-uol-blue-deep">
              Event details
            </Link>
            {activeEvent.registrationUrl && (
              <a href={activeEvent.registrationUrl} target="_blank" rel="noreferrer" className="inline-flex border border-uol-blue px-5 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-blue hover:text-white">
                Register
              </a>
            )}
          </div>
          {events.length > 1 && (
            <div className="flex items-center gap-3" aria-label="Event carousel controls">
              <button type="button" onClick={previous} className="border border-uol-stone px-4 py-2 font-semibold text-uol-blue transition-colors hover:border-uol-blue" aria-label="Previous event">←</button>
              <span className="text-sm text-uol-charcoal">{activeIndex + 1} / {events.length}</span>
              <button type="button" onClick={next} className="border border-uol-stone px-4 py-2 font-semibold text-uol-blue transition-colors hover:border-uol-blue" aria-label="Next event">→</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
