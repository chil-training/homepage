import { useContext } from "react";
import Head from "next/head";
import Link from "next/link";
import Navbar from "../src/components/Navbar";
import EdiForm from "../src/components/EdiForm";
import { AuthContext } from "../src/context/AuthContext";

export default function ProfilePage() {
  const { user } = useContext(AuthContext);
  return (
    <>
      <Head><meta name="robots" content="noindex,nofollow" /></Head>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-28">
        <h1 className="mb-6 text-4xl font-bold text-uol-blue">My profile</h1>
        {user ? <EdiForm profile /> : <Link className="underline" href="/auth/login">Log in to view your profile</Link>}
      </main>
    </>
  );
}
