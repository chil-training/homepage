import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "../src/index.css";
import Head from "next/head";
import { AuthProvider } from "../src/context/AuthContext";
import { ProgressProvider } from "../src/context/ProgressContext";

export default function App({ Component, pageProps }) {
  return (
    <AuthProvider>
      <ProgressProvider>
        <Head>
          <title>CHIL Training | Civic Health Innovation Labs</title>
          <meta name="description" content="Your Health Innovation Learning Hub: training in AI and data science, human-centred design, and applied health innovation from Civic Health Innovation Labs." />
          <meta name="robots" content="index,follow" />
          <meta name="theme-color" content="#212B58" />
          <link rel="canonical" href="https://chil-training.co.uk" key="canonical" />
        </Head>
        <Component {...pageProps} />
      </ProgressProvider>
    </AuthProvider>
  );
}
