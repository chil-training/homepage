import Navbar from "../src/components/Navbar";
import Certificates from "../src/routes/Certificates";
import Head from "next/head";

export default function CertificatesPage() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Navbar />
      <Certificates />
    </>
  );
}
