import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase_config";
import { getDoc, getDocs, doc, collection } from "firebase/firestore";
import Link from "next/link";
import Card from "../components/Card";
import CPDTrainingCard from "../components/CPDTrainingCard";


const Theme = () => {

    const router = useRouter();
    const theme_id = router.query.themeId;

    const { user } = useContext(AuthContext);
    const [guideData, setGuideData] = useState(null);
    const [themeData, setThemeData] = useState(null);


    const fetchThemeData = async (themeId) => {
        // Step 1: Get theme document
        const docRef = doc(db, "themes", themeId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            setThemeData({ id: docSnap.id, ...docSnap.data() });

            // Step 2: Get guides
            const guideRef = collection(docRef, "guides");
            const guideSnap = await getDocs(guideRef);

            if (!guideSnap.empty) {
                const guides = guideSnap.docs.map((guideDoc) => ({ id: guideDoc.id, ...guideDoc.data() }));

                // Sort guides by index
                guides.sort((a, b) => a.index - b.index);
                setGuideData(guides);
            }

        }
    }

    useEffect(() => {
        if (user && typeof theme_id === "string" && theme_id) {
            fetchThemeData(theme_id);
        }
    }, [user, theme_id]);


    if (!user) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to view this content.</p>
            </div>
        )
    } else if (!themeData) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">Loading...</p>
            </div>
        )
    } else {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28 text-left">
                <div className="mb-12 max-w-4xl">
                    <h1 className="text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">
                        {themeData.title}
                    </h1>
                    <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-uol-charcoal">
                        {themeData.description}
                    </p>
                </div>
                <div className="mb-6 border-b border-uol-stone pb-3">
                    <h2 className="text-2xl font-bold text-uol-blue">Guides</h2>
                </div>
                {
                    guideData && guideData.length > 0 ? (
                        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
                            {guideData.map((guide, index) => (
                                <li key={index}>
                                    <Link href={`/guide?guideId=${theme_id}_${guide.id}`}>
                                        <Card item={guide} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-uol-charcoal">Loading...</p>
                }
                <CPDTrainingCard />
            </div>
        );
    }
}

export default Theme;
