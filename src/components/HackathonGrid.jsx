import Link from "next/link";
import { accentFor } from "../data/challengeAccents";

// Challenges come from Firestore. The homepage reads them in
// getStaticProps and passes them down, so the links are in the pre-built
// HTML and each challenge page is reachable by a crawler.
export default function HackathonGrid({ challenges }) {
  if (!challenges || challenges.length === 0) return null;

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {challenges.map((challenge, index) => {
        const accent = accentFor(challenge.accent);

        return (
          <Link key={challenge.id} href={`/challenges/${challenge.id}`} className="group block">
            <article className="relative flex h-full min-h-64 flex-col border border-uol-stone bg-white p-6 transition-colors group-hover:border-uol-blue">
              <span className={`absolute inset-x-0 top-0 h-1 ${accent.bar}`} aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-uol-blue">Challenge {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 text-xl font-bold leading-tight text-uol-blue">{challenge.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-uol-charcoal">{challenge.summary}</p>
              <p className="mt-auto pt-6 text-sm font-semibold text-uol-blue group-hover:underline">Read the brief →</p>
            </article>
          </Link>
        );
      })}
    </div>
  );
}
