import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { SkipForward } from "lucide-react";
import Layout from "@/components/layout/Layout";
import CinematicHome from "@/components/cinematic/CinematicHome";
import { useIntroVideo } from "@/hooks/useIntroVideo";

type Stage = "intro" | "home";

const Index = () => {
  const { video: introMedia, loading: introLoading } = useIntroVideo();
  const [stage, setStage] = useState<Stage>(() => {
    if (typeof window === "undefined") return "home";
    return sessionStorage.getItem("introSeen") === "true" ? "home" : "intro";
  });
  const [showSkip, setShowSkip] = useState(false);
  const introRef = useRef<HTMLVideoElement | null>(null);
  const introVideoUrl = introMedia?.mediaType === "video" ? introMedia.mediaUrl : null;
  const introPoster = introMedia?.thumbnail || undefined;

  useEffect(() => {
    if (stage === "intro" && !introLoading && !introVideoUrl) {
      finishIntro();
      return;
    }

    if (stage === "intro") {
      const timeout = window.setTimeout(() => setShowSkip(true), 2500);
      introRef.current?.play().catch(() => {
        /* Autoplay might be blocked; user can tap video */
      });
      return () => window.clearTimeout(timeout);
    }
    setShowSkip(false);
  }, [introLoading, introVideoUrl, stage]);

  const finishIntro = () => {
    sessionStorage.setItem("introSeen", "true");
    setStage("home");
  };

  const handleSkip = () => {
    introRef.current?.pause();
    finishIntro();
  };

  return (
    <>
      <Helmet>
        <title>Doc Research | Immersive Intro</title>
        <meta
          name="description"
          content="Cinematic research experience with an intro bumper and full-screen showcase."
        />
      </Helmet>

      {stage === "intro" && (
        <div className="relative h-screen w-full overflow-hidden bg-black">
          <video
            ref={introRef}
            src={introVideoUrl || undefined}
            poster={introPoster}
            className="absolute inset-0 h-full w-full object-cover"
            muted
            playsInline
            autoPlay
            onEnded={finishIntro}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
          <div className="absolute top-6 left-6 text-xs font-semibold uppercase tracking-[0.3em] text-white/70">
            Intro video
          </div>
          {showSkip && (
            <button
              onClick={handleSkip}
              className="absolute right-6 top-6 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-black transition hover:bg-white"
            >
              Skip intro
              <SkipForward className="h-4 w-4" />
            </button>
          )}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-center text-sm text-white/70">
            Playing intro • Full experience starts shortly
          </div>
        </div>
      )}

      {stage === "home" && (
        <Layout>
          <CinematicHome />
        </Layout>
      )}
    </>
  );
};

export default Index;
