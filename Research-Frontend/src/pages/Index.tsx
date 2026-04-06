import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowRight, SkipForward } from "lucide-react";
import Layout from "@/components/layout/Layout";
import CinematicHome from "@/components/cinematic/CinematicHome";

type Stage = "start" | "intro" | "home";

const INTRO_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
const HOME_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const Index = () => {
  const [stage, setStage] = useState<Stage>(() => {
    if (typeof window === "undefined") return "start";
    return sessionStorage.getItem("introSeen") === "true" ? "home" : "start";
  });
  const [showSkip, setShowSkip] = useState(false);
  const introRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (stage === "intro") {
      const timeout = window.setTimeout(() => setShowSkip(true), 5000);
      introRef.current?.play().catch(() => {
        /* Autoplay might be blocked; user can tap video */
      });
      return () => window.clearTimeout(timeout);
    }
    setShowSkip(false);
  }, [stage]);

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

      {stage !== "home" && (
        <>
          {stage === "start" && (
            <div className="flex h-screen w-full items-center justify-center bg-black text-white">
              <button
                onClick={() => setStage("intro")}
                className="group relative inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-8 py-4 font-comic text-2xl tracking-wide transition hover:-translate-y-0.5 hover:bg-white/15 hover:shadow-[0_10px_40px_rgba(0,0,0,0.4)]"
              >
                Start
                <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" />
                <span className="absolute inset-0 rounded-full bg-white/5 blur-sm transition opacity-0 group-hover:opacity-100" />
              </button>
            </div>
          )}

          {stage === "intro" && (
            <div className="relative h-screen w-full overflow-hidden bg-black">
              <video
                ref={introRef}
                src={INTRO_VIDEO}
                className="absolute inset-0 h-full w-full object-cover"
                muted
                playsInline
                autoPlay
                onEnded={finishIntro}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10" />
              <div className="absolute top-6 left-6 text-xs font-semibold uppercase tracking-[0.3em] text-white/70">
                Intro bumper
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
        </>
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
