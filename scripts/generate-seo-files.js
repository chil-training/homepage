// Static export has no server, so pages/sitemap.xml.js and pages/robots.txt.js
// (which used to write raw XML/text via getServerSideProps's `res`) can't work
// any more — `next build` only ever produces HTML documents. This script
// re-runs the same data selection after the export and writes the literal
// files into `out/` instead.
//
// Run via the `postbuild` npm script, so `npm run build` always produces both.

import { writeFile } from "node:fs/promises";
import { EVENTS } from "../src/data/events.js";
import { SHOW_HACKATHONS } from "../src/data/features.js";
import { selectAllPublishedEvents, selectPublishedChallenges } from "../src/utils/events.js";
import { fetchPublicCollection } from "../src/utils/firestoreRest.js";
import { toIsoString } from "../src/utils/dates.js";

const siteUrl = "https://chil-training.co.uk";
const outDir = "out";

// Authenticated routes (/theme, /guide, /event, /admin) are deliberately
// absent: they are noindexed and their content is behind a login.
//
// The hackathon routes are only listed while they are live; with the switch off
// (src/data/features.js) those pages export the 404 page, so a sitemap entry
// would point crawlers at a dead URL.
const staticPaths = SHOW_HACKATHONS
  ? ["/", "/events/", "/challenges/", "/auth/login/", "/auth/register/"]
  : ["/", "/auth/login/", "/auth/register/"];

async function generateSitemap() {
  const hackathonChallenges = SHOW_HACKATHONS ? await fetchPublicCollection("hackathonChallenges") : [];

  const entries = [
    ...staticPaths.map((path) => ({ path })),
    ...(SHOW_HACKATHONS
      ? selectAllPublishedEvents(EVENTS).map((event) => ({
          path: `/events/${event.id}/`,
          lastmod: toIsoString(event.updatedAt),
        }))
      : []),
    ...(SHOW_HACKATHONS
      ? selectPublishedChallenges(hackathonChallenges).map((challenge) => ({
          path: `/challenges/${challenge.id}/`,
          lastmod: toIsoString(challenge.updatedAt),
        }))
      : []),
  ];

  const body = entries
    .map(({ path, lastmod }) => `<url><loc>${siteUrl}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`)
    .join("");

  await writeFile(
    `${outDir}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`,
  );
}

async function generateRobots() {
  await writeFile(`${outDir}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
}

await generateSitemap();
await generateRobots();
