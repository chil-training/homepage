import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { listCertificates } from "../utils/progress";
import { auth } from "../firebase_config";

const navLink = "text-sm font-medium text-white/85 transition-colors hover:text-uol-yellow focus-visible:outline-uol-yellow";

const menuItem = "block px-4 py-2.5 text-sm text-uol-charcoal transition-colors hover:bg-uol-mist hover:text-uol-blue focus-visible:outline-uol-blue";

const Navbar = () => {

    const { user, userMeta } = useContext(AuthContext);
    const { progress } = useContext(ProgressContext);
    const router = useRouter();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const certificateCount = listCertificates(progress).length;

    useEffect(() => {
        if (!menuOpen) return undefined;

        const handlePointerDown = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
        };
        const handleKeyDown = (event) => {
            if (event.key === "Escape") setMenuOpen(false);
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [menuOpen]);

    const handleLogOut = async () => {
        setMenuOpen(false);
        await auth?.signOut();
        router.push("/");
    };

    return (
        <nav className="fixed top-0 z-20 w-full bg-uol-blue text-white print:hidden">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
                <div className="flex items-center gap-5 sm:gap-8">
                    <Link href="/" aria-label="Civic Health Innovation Labs home">
                        <img src="/images/chil-logo-white.png" alt="Civic Health Innovation Labs" className="h-5 w-auto sm:h-6" />
                    </Link>
                    <Link href="/training/" className={navLink}>
                        <span className="sm:hidden">Training</span>
                        <span className="hidden sm:inline">My Training</span>
                    </Link>
                </div>
                {user ? (
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-expanded={menuOpen}
                            aria-haspopup="true"
                            aria-controls="account-menu"
                            className="flex items-center gap-2 text-sm font-medium text-white/85 transition-colors hover:text-uol-yellow focus-visible:outline-uol-yellow"
                        >
                            {userMeta?.nickname ? (
                                <span className="hidden sm:inline">Hi, {userMeta.nickname}</span>
                            ) : (
                                <span className="hidden sm:inline">Account</span>
                            )}
                            <span className="sm:hidden">Account</span>
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                            >
                                <path d="M5 7.5 10 12.5 15 7.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

                        {menuOpen && (
                            <div
                                id="account-menu"
                                className="absolute right-0 top-full z-30 mt-2 w-60 border border-uol-stone bg-white text-left"
                            >
                                <div className="border-b border-uol-stone px-4 py-3">
                                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-uol-grey">Signed in</p>
                                    <p className="mt-1 truncate text-sm font-semibold text-uol-blue">
                                        {userMeta?.nickname || user.email}
                                    </p>
                                </div>
                                <Link href="/profile/" className={menuItem} onClick={() => setMenuOpen(false)}>My profile</Link>
                                <Link href="/training/" className={menuItem} onClick={() => setMenuOpen(false)}>
                                    My training
                                </Link>
                                <Link href="/certificates/" className={`${menuItem} flex items-center justify-between gap-2`} onClick={() => setMenuOpen(false)}>
                                    <span>Certificates</span>
                                    {certificateCount > 0 && (
                                        <span className="border border-uol-stone px-1.5 py-0.5 text-xs font-semibold text-uol-charcoal">
                                            {certificateCount}
                                        </span>
                                    )}
                                </Link>
                                {userMeta?.admin && (
                                    <Link href="/admin/" className={menuItem} onClick={() => setMenuOpen(false)}>
                                        Admin
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={handleLogOut}
                                    className={`${menuItem} w-full border-t border-uol-stone text-left font-medium`}
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-3 sm:gap-6">
                        <Link href="/auth/login" className={navLink}>
                            Login
                        </Link>
                        <Link
                            href="/auth/register"
                            className="bg-uol-yellow px-4 py-2 text-sm font-semibold text-uol-blue transition-colors hover:bg-uol-yellow-deep focus-visible:outline-white"
                        >
                            Register
                        </Link>
                    </div>
                )}
            </div>

        </nav>
    )
}

export default Navbar
