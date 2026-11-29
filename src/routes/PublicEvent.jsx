import Link from "next/link";
import { formatDateRange, toIsoString } from "../utils/dates";

const Detail = ({ term, children }) => (
  <div className="border-t border-white/20 pt-4">
    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-uol-yellow">{term}</dt>
    <dd className="mt-1 text-lg text-white">{children}</dd>
  </div>
);

const Card = ({ title, highlight, span, children }) => (
  <div
    className={`border-y border-r bg-white p-6 ${span === "full" ? "sm:col-span-2" : ""} ${
      highlight ? "border-y-uol-blue border-r-uol-blue border-l-4 border-l-uol-yellow bg-uol-mist" : "border-uol-stone"
    }`}
  >
    <h2 className="text-lg font-bold text-uol-blue">{title}</h2>
    <div className="mt-3 leading-relaxed text-uol-ink">{children}</div>
  </div>
);

const PublicEvent = ({ event }) => (
  <>
    <header className="bg-uol-blue px-4 pb-16 pt-36 text-white">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm font-semibold text-white/80 hover:text-uol-yellow hover:underline focus-visible:outline-uol-yellow">← All CHIL events</Link>
        {event.isPast && (
          <p className="mt-6 inline-block border border-white/30 px-3 py-1 text-sm font-semibold text-white/80">
            This event has taken place
          </p>
        )}
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-uol-yellow">{event.eventType || "CHIL event"}</p>
        <h1 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">{event.title}</h1>
        {event.description && <p className="mt-6 max-w-3xl text-xl leading-relaxed text-white/85">{event.description}</p>}
        {!event.isPast && (
          <p className="mt-5 inline-flex items-center gap-2 border border-white/30 px-3 py-1 text-sm font-semibold text-white">
            Open to all backgrounds — no experience required
          </p>
        )}

        <dl className="mt-10 grid gap-6 sm:grid-cols-2">
          <Detail term="When">
            <time dateTime={toIsoString(event.startAt) || undefined}>{formatDateRange(event.startAt, event.endAt)}</time>
          </Detail>
          <Detail term="Where">{event.location || "Location to be confirmed"}</Detail>
        </dl>

        {event.registrationUrl && (
          <a
            href={event.registrationUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex bg-uol-yellow px-6 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep focus-visible:outline-white"
          >
            Register for this event
          </a>
        )}
      </div>
    </header>

    {event.cards && event.cards.length > 0 && (
      <main className="bg-uol-mist px-4 py-16">
        <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2">
          {event.cards.map((card) => (
            <Card key={card.title} title={card.title} highlight={card.highlight} span={card.span}>
              {card.body && <p>{card.body}</p>}
              {card.schedule && (
                <ul className="space-y-3">
                  {card.schedule.map((slot) => (
                    <li key={slot.time} className="flex gap-4">
                      <span className="w-16 shrink-0 font-semibold text-uol-blue">{slot.time}</span>
                      <span>{slot.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      </main>
    )}
  </>
);

export default PublicEvent;
