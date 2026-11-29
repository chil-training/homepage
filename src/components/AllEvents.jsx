import Link from "next/link";
import { formatDateRange } from "../utils/dates";
import { accentForIndex } from "../data/challengeAccents";

// The homepage carousel shows one event at a time; this lists every event
// (including past ones, greyed out) so nothing is only reachable by clicking
// through the carousel.
export default function AllEvents({ events }) {
  if (!events || events.length === 0) return null;

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, index) => {
        const accent = accentForIndex(index);

        return (
          <li key={event.id}>
            <Link
              href={`/events/${event.id}`}
              className={`group relative flex h-full flex-col border p-6 transition-colors ${
                event.isPast
                  ? "border-uol-stone bg-uol-mist hover:border-uol-grey"
                  : "border-uol-stone bg-white hover:border-uol-blue"
              }`}
            >
              <span className={`absolute inset-x-0 top-0 h-1 ${event.isPast ? "bg-uol-stone" : accent.bar}`} aria-hidden="true" />
              <div className="flex flex-wrap items-center gap-2">
                <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${event.isPast ? "text-uol-charcoal" : "text-uol-blue"}`}>{event.eventType || "CHIL event"}</p>
                {event.isPast ? (
                  <span className="border border-uol-stone bg-white px-2 py-0.5 text-xs font-semibold text-uol-charcoal">Past event</span>
                ) : (
                  <span className="border border-uol-blue/30 px-2 py-0.5 text-xs font-semibold text-uol-blue">Open to all</span>
                )}
              </div>
              <h3 className="mt-3 text-xl font-bold leading-tight text-uol-blue group-hover:underline">{event.title}</h3>
              {event.description && <p className="mt-2 text-sm leading-relaxed text-uol-charcoal">{event.description}</p>}
              <p className="mt-4 text-sm font-semibold text-uol-charcoal">
                <time dateTime={event.startAt || undefined}>{formatDateRange(event.startAt, event.endAt)}</time>
                {" · "}
                {event.location || "Location to be confirmed"}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
