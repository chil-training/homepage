import Navbar from "../src/components/Navbar";
import Dashboard from "../src/routes/Dashboard";
import Head from "next/head";
import { fetchPublicCollection } from "../src/utils/firestoreRest";
import { EVENTS } from "../src/data/events";
import { selectAllPublishedEvents, selectPublishedChallenges } from "../src/utils/events";
import { SHOW_HACKATHONS } from "../src/data/features";

export default function HomePage({ events, challenges }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Civic Health Innovation Labs",
    alternateName: "CHIL",
    url: "https://chil-training.co.uk",
    areaServed: "Liverpool City Region",
    description:
      "Your Health Innovation Learning Hub: health innovation training in AI and data science, human-centred design, and applied practice for Liverpool City Region.",
  };

  // A crawler that only sees the carousel would index one event, so every
  // upcoming event is also listed here as a linked item. Past events are
  // excluded from structured data even though they're still shown, greyed
  // out, in the "All events" grid below. While the hackathon surfaces are
  // switched off (src/data/features.js) there are no events to list.
  const upcomingEvents = SHOW_HACKATHONS ? events.filter((event) => !event.isPast) : [];
  const eventList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: upcomingEvents.map((event, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `https://chil-training.co.uk/events/${event.id}/`,
      name: event.title,
    })),
  };

  return <>
    <Head>
      <title>Your Health Innovation Learning Hub | CHIL Training</title>
      <meta name="description" content="From AI and data science to innovation and human-centred design, CHIL's learning platform builds the knowledge and practical skills to drive change in health and care." />
      <meta name="keywords" content="health innovation training, Liverpool health data, CHIL, AI and data science, human-centred design, CPD" />
      <meta property="og:title" content="Your Health Innovation Learning Hub | CHIL Training" />
      <meta property="og:description" content="Health innovation training from Civic Health Innovation Labs — flexible online modules, applied challenges, and university CPD." />
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://chil-training.co.uk" />
      <meta name="twitter:card" content="summary" />
      <link rel="canonical" href="https://chil-training.co.uk" key="canonical" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      {upcomingEvents.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventList) }} />}
    </Head>
    <Navbar />
    <Dashboard events={events} challenges={challenges} />
  </>;
}

// Static export bakes the challenges list in at build time: a challenge
// added, edited, or removed in the admin panel won't show up on the
// signed-out homepage until the next deploy rebuilds the site.
//
// While the hackathon surfaces are switched off in src/data/features.js this
// returns empty lists without touching Firestore at all.
export async function getStaticProps() {
  if (!SHOW_HACKATHONS) {
    return { props: { events: [], challenges: [] } };
  }

  const hackathonChallenges = await fetchPublicCollection("hackathonChallenges");

  return {
    props: {
      events: selectAllPublishedEvents(EVENTS),
      challenges: selectPublishedChallenges(hackathonChallenges),
    },
  };
}
