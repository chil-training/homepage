import { useState, useEffect } from "react";
import Card from "../components/Card";
import CPDTrainingCard from "../components/CPDTrainingCard";
import Pill from "../components/Pill";
import Link from "next/link";
import { hasCertificate } from "../utils/progress";

const ThemesLayout = ({ themes, progress = {} }) => {

    const [primary_theme, setPrimaryTheme] = useState(null);
    const [other_themes, setOtherThemes] = useState([]);

    useEffect(() => {
        if (!themes || themes.length === 0) {
            return;
        }

        // Find the primary theme (index 0), falling back to the first theme.
        setPrimaryTheme(themes.find(theme => theme.index === 0) || themes[0]);

        // Filter and sort other themes
        setOtherThemes(themes.filter(theme => theme.index !== 0).sort((a, b) => a.index - b.index));
    }, [themes]);

    if (!primary_theme) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <div className="mb-4 inline-block h-10 w-10 animate-spin rounded-full border-2 border-uol-stone border-b-uol-blue"></div>
                    <p className="text-lg text-uol-charcoal">Loading training content...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="px-4">
            <div className="mb-12 max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Training</p>
                <h1 className="mt-3 text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">
                    Training themes
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-uol-charcoal">
                    Explore all of our health data training themes.
                </p>
            </div>

            <div>
                <div className="mb-6 flex items-center gap-3 border-b border-uol-stone pb-3">
                    <h2 className="text-2xl font-bold text-uol-blue">Themes</h2>
                    <span className="border border-uol-stone px-2 py-0.5 text-sm font-semibold text-uol-charcoal">
                        {themes.length}
                    </span>
                </div>

                {/* Primary Theme - Featured */}
                <div className="mb-6">
                    <Link
                        href={`/theme?themeId=${primary_theme.id}`}
                        className="block"
                    >
                        <Card
                            item={primary_theme}
                            featured
                            badge={hasCertificate(progress[primary_theme.id]) ? <Pill tone="certificate">Certificate</Pill> : null}
                        />
                    </Link>
                </div>

                {/* Other Themes */}
                {other_themes.length > 0 && (
                    <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {other_themes.map((theme, index) => (
                            <Link
                                key={index}
                                href={`/theme?themeId=${theme.id}`}
                            >
                                <Card
                                    item={theme}
                                    badge={hasCertificate(progress[theme.id]) ? <Pill tone="certificate">Certificate</Pill> : null}
                                />
                            </Link>
                        ))}
                    </div>
                )}
            </div>
            <CPDTrainingCard />

        </div>
    );
}

export default ThemesLayout;
