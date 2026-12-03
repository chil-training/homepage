import { useContext, useEffect, useState } from "react"
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { db } from "../firebase_config";
import { getDocs, collection } from "firebase/firestore";
import ThemesLayout from "../layouts/ThemesLayout";


const TrainingApp = () => {

    const [themes, setThemes] = useState(null);
    const [error, setError] = useState(null);
    const { userMeta } = useContext(AuthContext);
    const { progress } = useContext(ProgressContext);

    const fetchThemes = async () => {
        try {
            const themesSnap = await getDocs(collection(db, "themes"));
            const allThemes = themesSnap.docs.map((themeDoc) => ({ id: themeDoc.id, ...themeDoc.data() }));

            allThemes.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
            setThemes(allThemes);
        } catch (fetchError) {
            console.error("Unable to load themes:", fetchError);
            setError("We couldn't load your training. Please refresh the page, or contact support if the problem continues.");
        }
    }

    useEffect(() => {
        if (userMeta) {
            fetchThemes();
        }
    }, [userMeta]);

    if (error) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="border-l-4 border-uol-pink bg-uol-mist px-4 py-3 text-uol-burgundy">{error}</p>
            </div>
        );
    } else if (userMeta && themes) {
        return (
            <div className="mx-auto max-w-7xl py-28">
                {themes.length > 0
                    ? <ThemesLayout themes={themes} progress={progress} />
                    : <p className="text-uol-charcoal">No themes are available yet.</p>}
            </div>
        )
    } else {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">Loading...</p>
            </div>
        );
    }
}

export default TrainingApp;
