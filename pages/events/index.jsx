import Head from "next/head";
import Link from "next/link";
import Navbar from "../../src/components/Navbar";
import { EVENTS } from "../../src/data/events";
import { SHOW_HACKATHONS } from "../../src/data/features";
import { selectAllPublishedEvents } from "../../src/utils/events";
import { formatDateRange } from "../../src/utils/dates";

const siteUrl = "https://chil-training.co.uk";
const description = "Hackathons, workshops, and networking from Civic Health Innovation Labs in Liverpool City Region — including past events for reference.";

export default function EventsPage({ events }) {
  return (
    <>
      <Head>
        <title>Events | CHIL Training</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index,follow" />
        <meta property="og:title" content="Events | CHIL Training" />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/events/`} />
        <meta name="twitter:card" content="summary" />
        <link rel="canonical" href={`${siteUrl}/events/`} key="canonical" />
      </Head>
      <Navbar />
      <main className="bg-uol-mist px-4 pb-20 pt-36">
        <section className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">What&apos;s on</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-uol-blue md:text-6xl">Events at CHIL</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">{description}</p>

          {events.length === 0 ? (
            <p className="mt-10 text-uol-charcoal">New CHIL events will be announced here shortly.</p>
          ) : (
            <ul className="mt-10 grid gap-4">
              {events.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/events/${event.id}`}
                    className={`group block border p-6 transition-colors ${
                      event.isPast
                        ? "border-uol-stone bg-uol-mist hover:border-uol-grey"
                        : "border-uol-stone bg-white hover:border-uol-blue"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-uol-blue">{event.eventType || "CHIL event"}</p>
                      {event.isPast ? (
                        <span className="border border-uol-stone bg-white px-2 py-0.5 text-xs font-semibold text-uol-charcoal">Past event</span>
                      ) : (
                        <span className="border border-uol-blue/30 px-2 py-0.5 text-xs font-semibold text-uol-blue">Open to all</span>
                      )}
                    </div>
                    <h2 className="mt-2 text-2xl font-bold leading-tight text-uol-blue group-hover:underline">{event.title}</h2>
                    {event.description && <p className="mt-2 leading-relaxed text-uol-charcoal">{event.description}</p>}
                    <p className="mt-4 text-sm font-semibold text-uol-charcoal">
                      <time dateTime={event.startAt || undefined}>{formatDateRange(event.startAt, event.endAt)}</time>
                      {" · "}
                      {event.location || "Location to be confirmed"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

export async function getStaticProps() {
  // The public event series is switched off until the hackathons are ready
  // (src/data/features.js) — export the 404 page for this route instead.
  if (!SHOW_HACKATHONS) return { notFound: true };

  return { props: { events: selectAllPublishedEvents(EVENTS) } };
}
