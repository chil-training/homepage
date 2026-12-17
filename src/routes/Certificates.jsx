import EdiForm from "../components/EdiForm";
import { useContext } from "react";
import Link from "next/link";
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { listCertificates, pendingCertificates } from "../utils/progress";
import { formatDay, timeOf } from "../utils/dates";
import CPDTrainingCard from "../components/CPDTrainingCard";

const Certificates = () => {
    const { user } = useContext(AuthContext);
    const { progress, loading } = useContext(ProgressContext);

    if (!user) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-28">
                <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to view your certificates.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="mx-auto max-w-5xl px-4 py-28">
                <p className="text-uol-charcoal">Loading...</p>
            </div>
        );
    }

    const pending = pendingCertificates(progress).length > 0;
    const certificates = listCertificates(progress)
        .sort((a, b) => timeOf(b.issuedAt) - timeOf(a.issuedAt));

    return (
        <div className="mx-auto max-w-5xl px-4 py-28">
            <div className="mb-10 max-w-3xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Your account</p>
                <h1 className="mt-3 text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">Certificates</h1>
                <p className="mt-4 text-lg leading-relaxed text-uol-charcoal">
                    Certificates you have earned by completing CHIL training themes.
                </p>
            </div>

            {pending && <div className="mb-8"><EdiForm /></div>}
            {certificates.length === 0 && !pending ? (
                <div className="border border-uol-stone bg-uol-mist p-8">
                    <p className="text-lg font-semibold text-uol-blue">No certificates yet</p>
                    <p className="mt-2 max-w-2xl text-uol-charcoal">
                        Complete at least three videos in a theme to earn its certificate. You can rate the theme from 1 to 5 as well.
                    </p>
                    <Link
                        href="/training/"
                        className="mt-5 inline-flex bg-uol-yellow px-5 py-3 font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep"
                    >
                        Go to my training
                    </Link>
                </div>
            ) : (
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {certificates.map((certificate) => (
                        <li
                            key={certificate.themeId}
                            className="flex h-full flex-col justify-between border border-uol-stone bg-white p-6"
                        >
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-uol-blue">Certificate of completion</p>
                                <h2 className="mt-2 text-2xl font-bold leading-tight text-uol-blue">{certificate.themeTitle}</h2>
                                <p className="mt-2 text-sm text-uol-charcoal">Issued {formatDay(certificate.issuedAt)}</p>
                                {certificate.rating && (
                                    <p className="mt-1 text-sm text-uol-charcoal">Your rating: {certificate.rating} / 5</p>
                                )}
                            </div>
                            <Link
                                href={`/certificate?themeId=${certificate.themeId}`}
                                className="mt-6 inline-flex w-fit border border-uol-blue px-4 py-2 text-sm font-semibold text-uol-blue transition-colors hover:bg-uol-blue hover:text-white"
                            >
                                View certificate
                            </Link>
                        </li>
                    ))}
                </ul>
            )}

            <CPDTrainingCard />
        </div>
    );
};

export default Certificates;
