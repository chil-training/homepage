import Head from "next/head";
import Navbar from "../../src/components/Navbar";
import HackathonGrid from "../../src/components/HackathonGrid";
import { fetchPublicCollection } from "../../src/utils/firestoreRest";
import { SHOW_HACKATHONS } from "../../src/data/features";
import { selectPublishedChallenges } from "../../src/utils/events";

const siteUrl = "https://chil-training.co.uk";
const description = "Health and life sciences hackathon challenges from Civic Health Innovation Labs, drawn from Liverpool City Region health priorities.";

export default function ChallengesPage({ challenges }) {
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: challenges.map((challenge, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/challenges/${challenge.id}/`,
      name: challenge.title,
    })),
  };

  return (
    <>
      <Head>
        <title>Hackathon Challenges | CHIL Training</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index,follow" />
        <meta property="og:title" content="Hackathon Challenges | CHIL Training" />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/challenges/`} />
        <meta name="twitter:card" content="summary" />
        <link rel="canonical" href={`${siteUrl}/challenges/`} key="canonical" />
        {challenges.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />}
      </Head>
      <Navbar />
      <main className="bg-uol-mist px-4 pb-20 pt-36">
        <section className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Hackathon challenges</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight text-uol-blue md:text-6xl">Pick a challenge to take on</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">{description} Open to undergraduates and the public; no prior health experience needed.</p>
          <div className="mt-10">
            {challenges.length > 0
              ? <HackathonGrid challenges={challenges} />
              : <p className="text-uol-charcoal">Challenges will be published here shortly.</p>}
          </div>
        </section>
      </main>
    </>
  );
}

// Static export bakes this in at build time: a challenge added, edited, or
// removed in the admin panel won't show up here until the next deploy
// rebuilds the site.
export async function getStaticProps() {
  // Hackathon challenges are switched off until they're ready to launch
  // (src/data/features.js) — export the 404 page for this route instead.
  if (!SHOW_HACKATHONS) return { notFound: true };

  return { props: { challenges: selectPublishedChallenges(await fetchPublicCollection("hackathonChallenges")) } };
}
