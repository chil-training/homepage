import { useContext } from "react";
import Link from "next/link";
import { AuthContext } from "../context/AuthContext";
import TrainingApp from "../components/TrainingApp";

const Training = () => {
    const { user } = useContext(AuthContext);

    if (!user) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-28">
                <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to access your training.</p>
            </div>
        );
    }

    return <TrainingApp />;
};

export default Training;
