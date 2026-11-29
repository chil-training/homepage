import { useRouter } from "next/router";
import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { getDoc, doc } from "firebase/firestore";
import { db } from "../firebase_config";
import Link from "next/link";
import CPDTrainingCard from "../components/CPDTrainingCard";
import YouTube from "react-youtube";
import Markdown from "react-markdown";

const Guide = () => {

  const router = useRouter();
  const guideId = router.query.guideId;

  const { user } = useContext(AuthContext);
  const [guideData, setGuideData] = useState(null);

  // Split slug into theme_id and guide_id
  const [theme_id, guide_id] = typeof guideId === "string" ? guideId.split("_") : [];

  const fetchGuideData = async (themeId, guideId) => {
    const docRef = doc(db, "themes", themeId, "guides", guideId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      setGuideData({ id: docSnap.id, ...docSnap.data() });
    }
  }

  useEffect(() => {
    if (user && theme_id && guide_id) {
      fetchGuideData(theme_id, guide_id);
    }
  }, [user, theme_id, guide_id]);


  return (
    <div>
      {user && guideData ?
        <div className="mx-auto max-w-7xl px-4 py-28">
          <h1 className="mb-8 text-4xl font-bold leading-tight text-uol-blue sm:text-5xl">{guideData.title}</h1>
          {guideData.videoId && (
            <div className="mx-auto mb-10 aspect-video w-full max-w-5xl bg-uol-blue">
              <YouTube
                videoId={guideData.videoId}
                className="h-full w-full"
                iframeClassName="h-full w-full"
                opts={{ width: "100%", height: "100%" }}
              />
            </div>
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
