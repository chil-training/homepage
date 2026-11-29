export default function CPDTrainingCard() {
    return (
        <div className="mt-12">
            <a
                href="https://www.liverpool.ac.uk/population-health/about/health-data-science/courses-and-workshops/"
                target="_blank"
                rel="noopener noreferrer"
                className="group block border border-uol-blue bg-uol-blue p-8 text-white transition-colors hover:bg-uol-blue-deep sm:p-10"
            >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-yellow">CPD</p>
                <h3 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">Continue your learning</h3>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/85">
                    Like this and want to learn more? Explore our CPD courses and workshops to further develop your health data science skills.
                </p>
                <span className="mt-6 inline-flex bg-uol-yellow px-5 py-3 font-semibold text-uol-blue transition-colors group-hover:bg-uol-yellow-deep">
                    View courses &amp; workshops
                </span>
            </a>
        </div>
    );
}
