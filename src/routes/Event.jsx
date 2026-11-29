import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Markdown from "react-markdown";
import { AuthContext } from "../context/AuthContext";
import { db } from "../firebase_config";
import { getDoc, doc } from "firebase/firestore";
import CPDTrainingCard from "../components/CPDTrainingCard";

const Detail = ({ term, children }) => (
    <div>
        <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-uol-charcoal">{term}</dt>
        <dd className="mt-1 text-uol-ink">{children}</dd>
    </div>
);

const Event = () => {

    const router = useRouter();
    const event_id = router.query.eventId;

    const { user } = useContext(AuthContext);
    const [eventData, setEventData] = useState(null);
    const [missing, setMissing] = useState(false);

    const fetchEventData = async (eventId) => {
        const docRef = doc(db, "events", eventId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            setEventData({ id: docSnap.id, ...docSnap.data() });
        } else {
            setMissing(true);
        }
    }

    useEffect(() => {
        if (user && typeof event_id === "string" && event_id) {
            fetchEventData(event_id);
        }
    }, [user, event_id]);

    if (!user) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to view this content.</p>
            </div>
        )
    }

    if (missing) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">This event could not be found. <Link href="/training" className="font-semibold text-uol-blue underline underline-offset-4">Back to your training</Link>.</p>
            </div>
        )
    }

    if (!eventData) {
        return <div className="mx-auto max-w-7xl px-4 py-28"><p className="text-uol-charcoal">Loading...</p></div>;
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-28">
            <Link href="/training" className="text-sm font-semibold text-uol-blue underline-offset-4 hover:underline">← Back to your training</Link>
            <h1 className="mt-6 text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">{eventData.title}</h1>
            {eventData.description && (
                <p className="mt-4 max-w-4xl whitespace-pre-line text-lg leading-relaxed text-uol-charcoal">{eventData.description}</p>
            )}

            <dl className="mt-8 grid gap-6 border-y border-uol-stone py-6 sm:grid-cols-3">
                {eventData.when && <Detail term="When">{eventData.when}</Detail>}
                {eventData.location && <Detail term="Where">{eventData.location}</Detail>}
                {eventData.audience && <Detail term="Who">{eventData.audience}</Detail>}
            </dl>

            {eventData.link && (
                <a
                    href={eventData.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex bg-uol-blue px-6 py-3 font-semibold text-white transition-colors hover:bg-uol-blue-deep"
                >
                    Register for this event
                </a>
            )}

            {eventData.markdown_content && (
                <div className="prose prose-lg mt-10 w-full max-w-none prose-headings:font-bold xl:prose-xl">
                    <Markdown>{eventData.markdown_content}</Markdown>
                </div>
            )}

            <CPDTrainingCard />
        </div>
    );
}

export default Event;
