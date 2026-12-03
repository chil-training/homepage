export default function Card({ item, featured = false, badge = null }) {
    return (
        <div
            className={`flex h-full min-h-64 flex-col justify-between bg-white p-6 text-left ${
                featured
                    ? "border-x border-b border-x-uol-blue border-b-uol-blue border-t-4 border-t-uol-yellow"
                    : "border border-uol-stone transition-colors hover:border-uol-blue"
            }`}
        >
            {/* Title and Description */}
            <div className="mb-4 flex-1">
                <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="text-2xl font-bold leading-tight text-uol-blue">{item.title}</h3>
                    {badge && <span className="shrink-0">{badge}</span>}
                </div>
                <p className="text-sm leading-relaxed text-uol-charcoal">{item.description}</p>
            </div>

            {/* Audience Detail */}
            <div className="border-t border-uol-stone pt-4">
                <div className="flex items-start gap-2">
                    <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-uol-grey" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <p className={`flex-1 text-sm ${item.audience ? "text-uol-charcoal" : "italic text-uol-grey"}`}>
                        {item.audience || "For all learners"}
                    </p>
                </div>
            </div>
        </div>
    );
}
