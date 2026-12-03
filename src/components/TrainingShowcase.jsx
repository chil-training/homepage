import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { accentFor, accentForIndex } from "../data/challengeAccents";
import { TRAINING_SHOWCASE } from "../data/trainingShowcase";

// A full-bleed, scroll-snap carousel. Every card stays in the DOM (so it is
// crawlable and keyboard-reachable through normal tabbing), the arrows nudge
// the track along by one card, and the track advances on its own every few
// seconds until someone hovers, focuses or pauses it.
//
// The loop: once mounted, the card list is rendered twice. When the track
// scrolls past the start of the second copy, it is silently rewound by exactly
// one copy. Because the two copies are identical, the rewind is invisible and
// the carousel never hits an end. The duplicate copy is hidden from assistive
// tech and taken out of the tab order.
const AUTO_ADVANCE_MS = 5000;
const GAP_PX = 24; // must match the `gap-6` on the track below

const reduceMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function TrainingShowcase() {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const [playing, setPlaying] = useState(true);
  const [looped, setLooped] = useState(false);

  // Duplicate the cards only after hydration so the static HTML stays clean.
  useEffect(() => {
    if (TRAINING_SHOWCASE.length > 1) setLooped(true);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !playing || !looped || TRAINING_SHOWCASE.length === 0) return undefined;
    if (reduceMotion()) return undefined;

    const pause = () => { pausedRef.current = true; };
    const resume = () => { pausedRef.current = false; };

    track.addEventListener("pointerenter", pause);
    track.addEventListener("pointerleave", resume);
    track.addEventListener("focusin", pause);
    track.addEventListener("focusout", resume);

    const cardStep = () => {
      const card = track.querySelector("[data-showcase-card]");
      return card ? card.offsetWidth + GAP_PX : track.clientWidth * 0.8;
    };

    // Distance from the first card of copy one to the first card of copy two.
    const loopPoint = () => cardStep() * TRAINING_SHOWCASE.length;

    // Rewind by one copy as soon as the second copy comes into view. The
    // content either side of the rewind is identical, so nothing moves.
    const rewind = () => {
      const point = loopPoint();
      if (point > 0 && track.scrollLeft >= point) {
        track.scrollLeft -= point;
      }
    };

    track.addEventListener("scroll", rewind, { passive: true });

    const timer = window.setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      track.scrollBy({ left: cardStep(), behavior: "smooth" });
    }, AUTO_ADVANCE_MS);

    return () => {
      window.clearInterval(timer);
      track.removeEventListener("scroll", rewind);
      track.removeEventListener("pointerenter", pause);
      track.removeEventListener("pointerleave", resume);
      track.removeEventListener("focusin", pause);
      track.removeEventListener("focusout", resume);
    };
  }, [playing, looped]);

  if (TRAINING_SHOWCASE.length === 0) return null;

  const offers = looped ? [...TRAINING_SHOWCASE, ...TRAINING_SHOWCASE] : TRAINING_SHOWCASE;

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const card = track.querySelector("[data-showcase-card]");
    const step = card ? card.offsetWidth + GAP_PX : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <div>
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-uol-charcoal">
          {TRAINING_SHOWCASE.length} training {TRAINING_SHOWCASE.length === 1 ? "offer" : "offers"}
        </p>
        <div className="flex items-center gap-3" aria-label="Training showcase controls">
          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            className="border border-uol-stone px-4 py-2 text-sm font-semibold text-uol-blue transition-colors hover:border-uol-blue"
            aria-label={playing ? "Pause automatic scrolling" : "Resume automatic scrolling"}
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            className="border border-uol-stone px-4 py-2 font-semibold text-uol-blue transition-colors hover:border-uol-blue"
            aria-label="Previous training offers"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            className="border border-uol-stone px-4 py-2 font-semibold text-uol-blue transition-colors hover:border-uol-blue"
            aria-label="More training offers"
          >
            →
          </button>
        </div>
      </div>

      <ul
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:scroll-px-[max(1rem,calc((100vw-80rem)/2))] lg:px-[max(1rem,calc((100vw-80rem)/2))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Training offers"
      >
        {offers.map((offer, index) => {
          const accent = offer.accent ? accentFor(offer.accent) : accentForIndex(index);
          const duplicate = index >= TRAINING_SHOWCASE.length;

          return (
            <li
              key={`${offer.title}-${index}`}
              data-showcase-card
              aria-hidden={duplicate || undefined}
              className="w-[85%] shrink-0 snap-start sm:w-[22rem] lg:w-[24rem]"
            >
              {/* One destination for the whole grid: registration is the only
                  way in, and signed-in visitors land back on their training. */}
              <Link
                href="/auth/register"
                tabIndex={duplicate ? -1 : undefined}
                className="group flex h-full min-h-64 flex-col border border-uol-stone bg-white p-6 transition-colors hover:border-uol-blue"
              >
                <span className={`h-1 w-12 ${accent.bar}`} aria-hidden="true" />
                <h3 className="mt-5 text-2xl font-bold leading-tight text-uol-blue">{offer.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-uol-charcoal">{offer.description}</p>
                {offer.audience && (
                  <p className="mt-4 border-t border-uol-stone pt-3 text-sm text-uol-grey">{offer.audience}</p>
                )}
                <p className="mt-auto pt-6 text-sm font-semibold text-uol-blue group-hover:underline">
                  Create an account to start →
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mx-auto mt-6 max-w-7xl px-4 text-sm text-uol-charcoal">
        Pick any offer to create an account and start learning, or{" "}
        <Link href="/auth/login" className="font-semibold text-uol-blue underline">
          log in
        </Link>{" "}
        if you already have one.
      </p>
    </div>
  );
}
