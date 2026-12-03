import Link from "next/link";
import LoginBox from "./LoginBox";
import UpcomingEvents from "./UpcomingEvents";
import HackathonGrid from "./HackathonGrid";
import AllEvents from "./AllEvents";
import Sponsors from "./Sponsors";
import Footer from "./Footer";
import TrainingShowcase from "./TrainingShowcase";
import { SHOW_HACKATHONS } from "../data/features";
import { TRAINING_SHOWCASE } from "../data/trainingShowcase";

// The three-step pathway from the homepage headline. Kept as lead/rest pairs so
// the copy reads as one sentence per card while the verb still stands out.
const PATHWAY = [
  {
    lead: "Learn online",
    rest: "with flexible, bite-sized modules designed around busy schedules.",
  },
  {
    lead: "Apply your skills",
    rest: "through Healthcare Challenge Hackathons and the HealthTech Innovation Bootcamp.",
  },
  {
    lead: "Advance further",
    rest: "with university CPD courses and specialist training programmes.",
  },
];

const HomeHero = ({ events, challenges, loggedIn }) => {
  return (
    <>
      {loggedIn && (
        <Link
          href="/training/"
          className="mt-16 block w-full bg-uol-mist px-4 py-3 text-center text-sm font-semibold text-uol-blue transition-colors hover:bg-uol-stone"
        >
          Looking for your training? <span className="underline">Click here</span>
        </Link>
      )}
      <section className={`w-full bg-uol-blue px-4 pb-20 text-white ${loggedIn ? "pt-16" : "pt-36"}`}>
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 flex flex-wrap items-center gap-6 sm:gap-10">
            <img
              src="/images/uol.png"
              alt="University of Liverpool"
              className="h-7 w-auto max-w-[45%] object-contain sm:h-8"
            />
            <img
              src="/images/chil-logo-white.png"
              alt="Civic Health Innovation Labs"
              className="h-[17px] w-auto max-w-[45%] object-contain sm:h-[19px]"
            />
            <img
              src="/images/chi-zone-logo-white.png"
              alt="CHI-Zone"
              className="h-7 w-auto max-w-[45%] object-contain sm:h-8"
            />
          </div>
          <div className="max-w-4xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-uol-yellow">Civic Health Innovation Labs</p>
            <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">Your Health Innovation Learning Hub</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-white/85">
              From AI and data science to innovation and human-centred design, our learning platform helps you build
              the knowledge and practical skills needed to drive change in health and care.
            </p>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/70">
              Developed with healthcare professionals, researchers and innovators, this hub provides a clear pathway
              from learning, to practice, to professional development.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#training" className="bg-uol-yellow px-6 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep focus-visible:outline-white">
                Explore our training
              </a>
              <Link
                href={loggedIn ? "/training/" : "/auth/register/"}
                className="border border-white/50 px-6 py-3 font-semibold text-white transition-colors hover:bg-white hover:text-uol-blue focus-visible:outline-white"
              >
                {loggedIn ? "Go to my training" : "Create an account"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-uol-mist px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">What you can do</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">A pathway from learning to practice</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {PATHWAY.map((step, index) => (
              <li key={step.lead} className="border-t-4 border-t-uol-blue bg-white p-6 sm:p-8">
                <p className="text-sm font-semibold tracking-wide text-uol-grey">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-3 text-lg leading-relaxed text-uol-ink">
                  <span className="font-semibold text-uol-blue">{step.lead}</span> {step.rest}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {TRAINING_SHOWCASE.length > 0 && (
        <section id="training-offers" className="scroll-mt-20 bg-white py-20">
          <div className="mx-auto max-w-7xl px-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Training offers</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">What you can learn</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">
              A taste of what&apos;s on the platform. Pick an offer to create your account and start learning.
            </p>
          </div>
          {/* The carousel itself breaks out of the container so cards can run
              edge to edge; TrainingShowcase pads its own ends to line up with
              the heading above. */}
          <div className="mt-10">
            <TrainingShowcase />
          </div>
        </section>
      )}

      <section id="training" className="scroll-mt-20 w-full bg-uol-blue px-4 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-yellow">Training gateway</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">Continue your health data training</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/85">
                {loggedIn
                  ? "Head to your training area to access your courses, themes, and learning events."
                  : "Sign in to access your courses, themes, and learning events."}
              </p>
            </div>
            <div className="justify-self-center lg:justify-self-end">
              {loggedIn ? (
                <Link
                  href="/training/"
                  className="inline-flex bg-uol-yellow px-6 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep focus-visible:outline-white"
                >
                  Go to my training
                </Link>
              ) : (
                <LoginBox />
              )}
            </div>
          </div>
        </div>
      </section>

      {SHOW_HACKATHONS && events && events.length > 0 && (
        <section id="upcoming-events" className="scroll-mt-20 bg-uol-mist px-4 py-20">
          <section className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">What&apos;s on</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">Upcoming events at CHIL</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">Join workshops, talks, and collaborative sessions that turn health data into meaningful local action.</p>
            <div className="mt-10"><UpcomingEvents initialEvents={events} /></div>
          </section>
        </section>
      )}
      {SHOW_HACKATHONS && events && events.length > 0 && (
        <section className="bg-white px-4 py-20">
          <section className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">All events</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">Every CHIL event</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">The full calendar, including past events, so nothing is only reachable by clicking through the carousel above.</p>
            <div className="mt-10"><AllEvents events={events} /></div>
          </section>
        </section>
      )}
      {SHOW_HACKATHONS && challenges && challenges.length > 0 && (
        <section className="bg-uol-mist px-4 py-20">
          <section className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Hackathon challenges</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-uol-blue sm:text-4xl">Pick a challenge to take on</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-uol-charcoal">Ten health and life sciences problems drawn from Liverpool City Region priorities. Open to undergraduates and the public; no prior health experience needed.</p>
            <div className="mt-10"><HackathonGrid challenges={challenges} /></div>
            <Link href="/challenges" className="mt-10 inline-flex bg-uol-blue px-5 py-3 font-semibold text-white transition-colors hover:bg-uol-blue-deep">
              See all challenges
            </Link>
          </section>
        </section>
      )}
      <Sponsors />
      <Footer />
    </>
  )
}

export default HomeHero;
