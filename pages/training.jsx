import Navbar from "../src/components/Navbar";
import Training from "../src/routes/Training";
import Head from "next/head";

export default function TrainingPage() {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Navbar />
      <Training />
    </>
  );
}
