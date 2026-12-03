import Link from "next/link";
import { SHOW_HACKATHONS } from "../data/features";

const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="bg-uol-blue px-4 py-14 text-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-8 border-t border-white/15 pt-10 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-lg font-semibold">Civic Health Innovation Labs</p>
                    <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/70">
                        Building practical health and life sciences solutions with Liverpool City Region communities.
                    </p>
                </div>
                <nav className="flex flex-col gap-2 text-sm sm:flex-row sm:gap-8" aria-label="Footer">
                    {SHOW_HACKATHONS && (
                        <>
                            <Link href="/events" className="text-white/85 hover:text-uol-yellow focus-visible:outline-uol-yellow">Events</Link>
                            <Link href="/challenges" className="text-white/85 hover:text-uol-yellow focus-visible:outline-uol-yellow">Challenges</Link>
                        </>
                    )}
                    <Link href="/auth/login" className="text-white/85 hover:text-uol-yellow focus-visible:outline-uol-yellow">Training login</Link>
                </nav>
            </div>
            <div className="mx-auto mt-10 max-w-7xl text-xs text-white/60">
                © {year} Civic Health Innovation Labs. All rights reserved.
            </div>
        </footer>
    );
};

export default Footer;
