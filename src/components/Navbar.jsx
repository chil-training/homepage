import { useContext } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AuthContext } from "../context/AuthContext";
import { auth } from "../firebase_config";

const navLink = "text-sm font-medium text-white/85 transition-colors hover:text-uol-yellow focus-visible:outline-uol-yellow";

const Navbar = () => {

    const { user, userMeta } = useContext(AuthContext);
    const router = useRouter();

    const handleLogOut = async () => {
        await auth?.signOut();
        router.push("/");
    };

    return (
        <nav className="fixed top-0 z-20 w-full bg-uol-blue text-white">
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
                    <div className="flex items-center gap-3 sm:gap-6">
                        {userMeta?.nickname && <p className="hidden text-sm text-white/70 sm:block">Hi, {userMeta.nickname}</p>}
                        {userMeta && userMeta.admin && (
                            <Link href="/admin" className="text-sm font-semibold text-uol-yellow hover:underline focus-visible:outline-uol-yellow">
                                Admin
                            </Link>
                        )}
                        <button type="button" className={navLink} onClick={handleLogOut}>Logout</button>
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
