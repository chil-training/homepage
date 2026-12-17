import { useRouter } from "next/router";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { ProgressContext } from "../context/ProgressContext";
import { getDoc, doc } from "firebase/firestore";
import { db } from "../firebase_config";
import Link from "next/link";
import CPDTrainingCard from "../components/CPDTrainingCard";
import Pill from "../components/Pill";
import { canRateTheme, isGuideWatched } from "../utils/progress";
import YouTube from "react-youtube";
import Markdown from "react-markdown";

const Guide = () => {

  const router = useRouter();
  const guideId = router.query.guideId;

  const { user } = useContext(AuthContext);
  const { progress, recordGuideWatched } = useContext(ProgressContext);
  const [guideData, setGuideData] = useState(null);
  const [themeTitle, setThemeTitle] = useState("");
  const [saveError, setSaveError] = useState(null);

  // Split slug into theme_id and guide_id
  const [theme_id, guide_id] = typeof guideId === "string" ? guideId.split("_") : [];

  const fetchGuideData = async (themeId, guideId) => {
    // The theme title is needed if this video is the one that earns the
    // learner's certificate.
    const [guideSnap, themeSnap] = await Promise.all([
      getDoc(doc(db, "themes", themeId, "guides", guideId)),
      getDoc(doc(db, "themes", themeId)),
    ]);

    if (themeSnap.exists()) setThemeTitle(themeSnap.data().title || "");

    if (guideSnap.exists()) {
      setGuideData({ id: guideSnap.id, ...guideSnap.data() });
    }
  }

  useEffect(() => {
    if (user && theme_id && guide_id) {
      fetchGuideData(theme_id, guide_id);
    }
  }, [user, theme_id, guide_id]);

  const watched = isGuideWatched(progress[theme_id], guide_id);

  // `onEnd` only fires once playback reaches the end, so this is the moment the
  // guide counts as completed.
  const handleVideoEnd = async () => {
    setSaveError(null);
    try {
      await recordGuideWatched(theme_id, guide_id, themeTitle, guideData.title);
    } catch (error) {
      console.error("Unable to save video completion:", error);
      setSaveError("We couldn't save your progress. Check your connection and try again.");
    }
  };

  return (
    <div>
      {user && guideData ?
        <div className="mx-auto max-w-7xl px-4 py-28">
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <h1 className="text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">{guideData.title}</h1>
            {watched && <Pill>Watched</Pill>}
          </div>
          {guideData.videoId && (
            <div className="mx-auto mb-10 aspect-video w-full max-w-5xl bg-uol-blue">
              <YouTube
                videoId={guideData.videoId}
                className="h-full w-full"
                iframeClassName="h-full w-full"
                opts={{ width: "100%", height: "100%" }}
                onEnd={handleVideoEnd}
              />
            </div>
          )}
          {canRateTheme(progress[theme_id]) && (
            <Link className="font-semibold text-uol-blue underline" href={`/certificate?themeId=${theme_id}`}>
              {progress[theme_id].certificate ? "View certificate" : "Get your certificate"}
            </Link>
          )}
          {saveError && (
            <p role="alert" className="mx-auto mb-8 max-w-5xl border-l-4 border-uol-pink bg-uol-mist px-4 py-3 text-sm text-uol-burgundy">
              {saveError}
            </p>
          )}
          <div className="prose prose-lg my-8 w-full max-w-none prose-headings:font-bold xl:prose-xl">
            <Markdown>{guideData.markdown_content}</Markdown>
          </div>
          <CPDTrainingCard />
        </div>
        :
        <div className="mx-auto max-w-7xl px-4 py-28">
          <p className="text-uol-charcoal">Please <Link href="/auth/login" className="font-semibold text-uol-blue underline underline-offset-4">log in</Link> to view this content.</p>
        </div>

      }
    </div>
  )
}


export default Guide;
