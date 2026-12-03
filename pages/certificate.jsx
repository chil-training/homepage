import Navbar from "../src/components/Navbar";
import Certificate from "../src/routes/Certificate";
import Head from "next/head";

export default function CertificatePage() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Navbar />
      <Certificate />
    </>
  );
}
