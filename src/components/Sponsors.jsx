const SPONSORS = [
  { src: "/images/ukgov.png", alt: "Funded by UK Government", className: "h-12" },
  { src: "/images/CAMM.png", alt: "Liverpool City Region Combined Authority", className: "h-12" },
  { src: "/images/metro.png", alt: "Liverpool City Region Metro Mayor", className: "h-11" },
  { src: "/images/uol.png", alt: "University of Liverpool", className: "h-16" },
  { src: "/images/chil-logo-white.png", alt: "Civic Health Innovation Labs", className: "h-9" },
  { src: "/images/chi-zone-logo-white.png", alt: "CHI-Zone", className: "h-[54px]" },
  { src: "/images/nhs-cheshire-merseyside-logo.png", alt: "NHS Cheshire and Merseyside", className: "h-16" },
  { src: "/images/ols-logo-white.png", alt: "OLS", className: "h-16" },
];

function SponsorLogo({ sponsor, decorative = false }) {
  return (
    <img
      src={sponsor.src}
      alt={decorative ? "" : sponsor.alt}
      loading="lazy"
      draggable={false}
      className={`${sponsor.className} w-auto shrink-0 object-contain`}
    />
  );
}

function SponsorRow({ duplicate = false }) {
  return (
    <div
      aria-hidden={duplicate ? "true" : undefined}
      className="flex shrink-0 items-center gap-x-12 pr-12 sm:gap-x-20 sm:pr-20"
    >
      {SPONSORS.map((sponsor) => (
        <SponsorLogo key={sponsor.src} sponsor={sponsor} decorative={duplicate} />
      ))}
    </div>
  );
}

export default function Sponsors() {
  return (
    <section className="w-full bg-uol-charcoal py-16">
      <div className="mx-auto max-w-7xl px-4">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-uol-yellow">Supported by</p>
      </div>

      {/* Moving strip: two identical rows scroll left; the duplicate makes the loop seamless. */}
      <div className="group relative mt-10 overflow-hidden motion-reduce:hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-uol-charcoal to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-uol-charcoal to-transparent sm:w-24" />
        <div className="flex w-max animate-sponsors-marquee items-center group-hover:[animation-play-state:paused]">
          <SponsorRow />
          <SponsorRow duplicate />
        </div>
      </div>

      {/* Static fallback for anyone who prefers reduced motion. */}
      <div className="mx-auto mt-10 hidden max-w-7xl flex-wrap items-center justify-center gap-x-16 gap-y-10 px-4 motion-reduce:flex">
        {SPONSORS.map((sponsor) => (
          <SponsorLogo key={sponsor.src} sponsor={sponsor} />
        ))}
      </div>
    </section>
  );
}
