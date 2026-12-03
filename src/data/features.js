// Launch switches for surfaces that are built but not live yet.
//
// The hackathon challenge pages (/challenges), the public CHIL event series
// (/events) and every homepage link into them are all still in the codebase.
// While `SHOW_HACKATHONS` is false those routes return the 404 page, the
// homepage omits their sections, and the sitemap leaves them out. Flip this to
// true to bring them all back — no other edits needed.
//
// A plain `.js` file so scripts/generate-seo-files.js (a Node script outside
// webpack) can import it by its literal extension.

export const SHOW_HACKATHONS = false;
