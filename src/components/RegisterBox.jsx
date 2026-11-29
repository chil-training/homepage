import { useContext, useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../firebase_config";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/router";
import { AuthContext } from "../context/AuthContext";
import { fieldClass, labelClass, formErrorClass, submitButtonClass, formLinkClass } from "../styles/form";

export default function RegisterBox() {

    const router = useRouter();
    const { setUserMeta } = useContext(AuthContext);
    const [error, setError] = useState(null);

    const getRegisterErrorMessage = (authError) => {
        switch (authError.code) {
            case "auth/email-already-in-use":
                return "An account with this email already exists. Try logging in instead.";
            case "auth/invalid-email":
                return "Please enter a valid email address.";
            case "auth/weak-password":
                return "Your password must be at least 6 characters long.";
            case "auth/operation-not-allowed":
                return "Registration is currently unavailable. Please contact support.";
            case "auth/network-request-failed":
                return "Network error. Please check your connection and try again.";
            default:
                return "We couldn't create your account. Please try again.";
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        const formData = new FormData(e.currentTarget);
        const email = formData.get("email").trim();
        const password = formData.get("password");
        const nickname = formData.get("nickname").trim();
        const is_hcp_uk = formData.get("is_hcp_uk") === "on";
        const role = formData.get("role").trim();

        try {
            // Create user with email and password
            const userCred = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCred.user;

            // Write the complete profile up front so the user goes straight to
            // their training and never sees a separate first-time setup form.
            await setDoc(doc(db, "users", user.uid), {
                nickname,
                is_hcp_uk,
                role,
                signed_up_at: serverTimestamp(),
                admin: false,
            });

            // AuthContext's onAuthStateChanged listener may have already read
            // users/{uid} before this write landed, leaving userMeta null. Seed
            // it here so /training renders immediately.
            setUserMeta({
                nickname,
                is_hcp_uk,
                role,
                admin: false,
            });

            router.push("/training/");
        } catch (error) {
            console.error("Registration failed:", error);
            setError(getRegisterErrorMessage(error));
        }
    }


    return (
        <div className="w-full max-w-md border border-uol-stone bg-white p-8 text-uol-ink">
            <h1 className="text-2xl font-bold leading-tight text-uol-blue">
                Register for CHIL Training
            </h1>
            {error && (
                <div role="alert" className={formErrorClass}>
                    {error}
                </div>
            )}
            <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="register-email" className={labelClass}>Email</label>
                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        className={fieldClass}
                        autoComplete="email"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="register-password" className={labelClass}>Password</label>
                    <input
                        id="register-password"
                        name="password"
                        type="password"
                        placeholder="At least 6 characters"
                        className={fieldClass}
                        autoComplete="new-password"
                        minLength={6}
                        required
                    />
                </div>
                <div>
                    <label htmlFor="register-nickname" className={labelClass}>What would you like us to call you?</label>
                    <input
                        id="register-nickname"
                        name="nickname"
                        type="text"
                        placeholder="Nickname"
                        className={fieldClass}
                        autoComplete="off"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="role" className={labelClass}>Role</label>
                    <input
                        id="role"
                        name="role"
                        type="text"
                        placeholder="Role"
                        className={fieldClass}
                        autoComplete="organization-title"
                    />
                </div>
                <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm text-uol-charcoal">
                        <input
                            name="is_hcp_uk"
                            type="checkbox"
                            className="h-4 w-4 accent-uol-blue"
                        />
                        <span>I am a Health Care Professional based in the UK</span>
                    </label>
                    <div className="group relative shrink-0">
                        <button
                            type="button"
                            aria-label="Why we ask for this information"
                            aria-describedby="register-hcp-info"
                            className="flex h-6 w-6 items-center justify-center border border-uol-stone text-sm font-semibold text-uol-charcoal transition-colors hover:border-uol-blue hover:text-uol-blue"
                        >
                            ?
                        </button>
                        <div
                            id="register-hcp-info"
                            role="tooltip"
                            className="pointer-events-none absolute right-0 top-full z-10 mt-2 w-64 bg-uol-blue px-3 py-2 text-xs font-normal leading-relaxed text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                            We collect this information to track who is using the platform, so we can better design content for the future.
                            <span className="absolute bottom-full right-2.5 border-4 border-transparent border-b-uol-blue" />
                        </div>
                    </div>
                </div>
                <button type="submit" className={`mt-2 ${submitButtonClass}`}>
                    Register
                </button>
            </form>
            <div className="mt-5 text-sm text-uol-charcoal">
                 Already have an account? <Link href="/auth/login" className={formLinkClass}>Log in</Link>
            </div>
        </div>
    )
}
