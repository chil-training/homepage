import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase_config";
import Link from "next/link";
import { useRouter } from "next/router";
import { fieldClass, labelClass, formErrorClass, submitButtonClass, formLinkClass } from "../styles/form";

const LoginBox = () => {

    const router = useRouter();
    const [error, setError] = useState(null);

    const getLoginErrorMessage = (authError) => {
        switch (authError.code) {
            case "auth/invalid-credential":
            case "auth/wrong-password":
            case "auth/user-not-found":
                return "Incorrect email or password. Please try again.";
            case "auth/invalid-email":
                return "Please enter a valid email address.";
            case "auth/user-disabled":
                return "This account has been disabled. Please contact support.";
            case "auth/too-many-requests":
                return "Too many unsuccessful attempts. Please wait a few minutes and try again.";
            case "auth/network-request-failed":
                return "Network error. Please check your connection and try again.";
            default:
                return "We couldn't log you in. Please try again.";
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email");
        const password = formData.get("password");

        try {
            // Send users straight to the training area so all of their course
            // content is visible after signing in.
            await signInWithEmailAndPassword(auth, email, password);
            router.push("/training/");
        } catch (authError) {
            console.error("Login failed:", authError);
            setError(getLoginErrorMessage(authError));
        }
    };

    return (
        <div className="w-full max-w-md border border-uol-stone bg-white p-8 text-uol-ink">
            <h1 className="text-2xl font-bold leading-tight text-uol-blue">
                Login to CHIL Training
            </h1>
            {error && (
                <div role="alert" className={formErrorClass}>
                    {error}
                </div>
            )}
            <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="login-email" className={labelClass}>Email</label>
                    <input
                        id="login-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        className={fieldClass}
                        autoComplete="email"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="login-password" className={labelClass}>Password</label>
                    <input
                        id="login-password"
                        name="password"
                        type="password"
                        placeholder="Password"
                        className={fieldClass}
                        autoComplete="current-password"
                        required
                    />
                </div>
                <button type="submit" className={submitButtonClass}>
                    Login
                </button>
            </form>
            <div className="mt-5 space-y-2 text-sm text-uol-charcoal">
                <p>Don&apos;t have an account? <Link href="/auth/register" className={formLinkClass}>Sign up</Link></p>
                <p>Forgot your password? <a href="mailto:hds-training@liverpool.ac.uk" className={formLinkClass}>Contact support</a></p>
            </div>
        </div>
    )
}

export default LoginBox
