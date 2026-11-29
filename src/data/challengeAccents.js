// Accent names are stored in Firestore and resolved here to University of
// Liverpool palette classes. Tailwind builds its stylesheet by scanning source
// files for literal class names, so every class below must stay written out in
// full — a class name assembled from a database value would be missing from
// the production CSS.
//
// The accent is used as a graphic (a 4px rule on cards and page headers), never
// as small text, because teal, sky, pink, orange, green and grey fall below
// 4.5:1 against white.

export const CHALLENGE_ACCENTS = {
  blue: { bar: "bg-uol-blue" },
  teal: { bar: "bg-uol-teal" },
  pink: { bar: "bg-uol-pink" },
  orange: { bar: "bg-uol-orange" },
  sky: { bar: "bg-uol-sky" },
  burgundy: { bar: "bg-uol-burgundy" },
  yellow: { bar: "bg-uol-yellow" },
  green: { bar: "bg-uol-green" },
  darkGreen: { bar: "bg-uol-dark-green" },
  charcoal: { bar: "bg-uol-charcoal" },
};

// Challenge documents written before the brand restyle store the old colour
// names. Keep resolving them so no record loses its accent; new documents
// should use the keys above.
const LEGACY_ACCENTS = {
  rose: "pink",
  fuchsia: "pink",
  violet: "darkGreen",
  red: "burgundy",
  lime: "green",
  amber: "yellow",
  indigo: "blue",
  slate: "charcoal",
};

export const ACCENT_KEYS = Object.keys(CHALLENGE_ACCENTS);

export function accentFor(key) {
  return CHALLENGE_ACCENTS[key] || CHALLENGE_ACCENTS[LEGACY_ACCENTS[key]] || CHALLENGE_ACCENTS.blue;
}

// Deterministic colour per position, for lists (events, challenges without an
// explicit accent) where each item should read as visually distinct.
export function accentForIndex(index) {
  return accentFor(ACCENT_KEYS[index % ACCENT_KEYS.length]);
}
