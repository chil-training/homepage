import Link from "next/link";
import Markdown from "react-markdown";
import { accentFor } from "../data/challengeAccents";
import CPDTrainingCard from "../components/CPDTrainingCard";

const Challenge = ({ challenge, position, related }) => {
  const accent = accentFor(challenge.accent);

  return (
    <>
      <header className="bg-uol-blue px-4 pb-16 pt-36 text-white">
        <div className="mx-auto max-w-7xl">
          <Link href="/challenges" className="text-sm font-semibold text-white/80 hover:text-uol-yellow hover:underline focus-visible:outline-uol-yellow">← All hackathon challenges</Link>
          <div className={`mt-8 h-1.5 w-16 ${accent.bar}`} aria-hidden="true" />
          {position && <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-uol-yellow">Challenge {String(position).padStart(2, "0")}</p>}
          <h1 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">{challenge.title}</h1>
          {challenge.summary && <p className="mt-6 max-w-3xl text-xl leading-relaxed text-white/85">{challenge.summary}</p>}
          {challenge.audience && (
            <p className="mt-8 inline-flex border border-white/30 px-4 py-2 text-sm font-semibold">{challenge.audience}</p>
          )}
        </div>
      </header>

      <main className="bg-white px-4 py-16">
        <div className="mx-auto max-w-7xl">
          {challenge.markdown_content ? (
            <article className="prose prose-lg max-w-none prose-headings:font-bold xl:prose-xl">
              <Markdown>{challenge.markdown_content}</Markdown>
            </article>
          ) : (
            <p className="text-lg text-uol-charcoal">A full brief for this challenge is coming soon.</p>
          )}

          {related && related.length > 0 && (
            <section className="mt-16 border-t border-uol-stone pt-10">
              <h2 className="text-2xl font-bold text-uol-blue">Other challenges</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => {
                  const itemAccent = accentFor(item.accent);
                  return (
                    <Link key={item.id} href={`/challenges/${item.id}`} className="group block">
                      <article className="relative h-full border border-uol-stone bg-white p-5 transition-colors group-hover:border-uol-blue">
                        <span className={`absolute inset-x-0 top-0 h-1 ${itemAccent.bar}`} aria-hidden="true" />
                        <h3 className="font-bold text-uol-blue group-hover:underline">{item.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-uol-charcoal">{item.summary}</p>
                      </article>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <CPDTrainingCard />
        </div>
      </main>
    </>
  );
};

export default Challenge;
