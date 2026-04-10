import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, FileText } from "lucide-react";
import { useAudio } from "@/contexts/AudioContext";
import { useResearch } from "@/contexts/ResearchContext";
import DocumentDrawer from "@/components/video/DocumentDrawer";
import { useHeroVideo } from "@/hooks/useHeroVideo";

const CinematicHero = () => {
  const { video: featuredVideo, loading: heroLoading } = useHeroVideo();
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();
  const { globalMuted, globalVolume } = useAudio();
  const { clearSelection, setActiveExplorerSection } = useResearch();
  const mockDocuments = [
    { id: "h1", title: "Overview Brief", url: "#", type: "PDF" },
    { id: "h2", title: "Field Notes", url: "#", type: "PDF" },
  ];

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = globalMuted;
      videoRef.current.volume = globalVolume;
    }
  }, [globalMuted, globalVolume]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {
          setIsPlaying(false);
        });
      }
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const hasFeaturedMedia = Boolean(featuredVideo?.mediaUrl);
  const featuredIsVideo = featuredVideo?.mediaType === "video";
  const isLoading = heroLoading;
  const displayTitle = isLoading
    ? "Loading featured media..."
    : featuredVideo?.title || "No featured media yet";
  const displayDescription = isLoading
    ? "Fetching the latest media details."
    : featuredVideo?.description || "Upload media to highlight it here.";

  return (
    <div 
      className="flex-1 relative overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Full-screen Media Background */}
      {hasFeaturedMedia ? (
        featuredIsVideo ? (
        <video
          ref={videoRef}
          poster={featuredVideo?.thumbnail}
          className="absolute inset-0 w-full h-full object-cover"
          loop
          playsInline
          autoPlay
          muted={globalMuted}
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        >
          <source src={featuredVideo?.mediaUrl} type={featuredVideo?.mimeType} />
        </video>
        ) : (
          <img
            src={featuredVideo?.mediaUrl}
            alt={featuredVideo?.title || "Featured image"}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-muted/40 via-background to-muted/20" />
      )}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-background/50" />

      {/* Content Overlay */}
      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col justify-end p-8 md:p-12"
          >
            {/* Video Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="max-w-2xl"
            >
              <p className="text-primary text-sm mb-2">
                {isLoading
                  ? "Loading..."
                  : "Featured research media"}
              </p>
              <h1 className="font-display text-4xl md:text-6xl text-foreground tracking-wider mb-4">
                {displayTitle}
              </h1>
              <p className="text-muted-foreground mb-6 line-clamp-2">
                {displayDescription}
              </p>

              {/* CTA */}
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    clearSelection();
                    setActiveExplorerSection("topics");
                  }}
                  className="px-6 py-3 bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
                >
                  Explore Research
                </button>
                <button
                  onClick={() => setDocumentsOpen(true)}
                  className="px-4 py-3 inline-flex items-center gap-2 bg-background/60 border border-border/50 text-sm text-foreground hover:bg-background/80 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  Documents
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Play Button */}
      {featuredIsVideo && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <AnimatePresence>
          {showControls && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={togglePlay}
              className="pointer-events-auto w-20 h-20 rounded-full bg-foreground/20 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-foreground/30 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </motion.button>
          )}
        </AnimatePresence>
        </div>
      )}

      {/* Duration Badge */}
      {hasFeaturedMedia && featuredIsVideo && (
        <div className="absolute bottom-4 right-4 px-3 py-1 bg-background/50 backdrop-blur-sm text-sm text-muted-foreground">
          {featuredVideo?.duration}
        </div>
      )}

      <DocumentDrawer
        isOpen={documentsOpen}
        onClose={() => setDocumentsOpen(false)}
        videoTitle={displayTitle}
        documents={mockDocuments}
      />
    </div>
  );
};

export default CinematicHero;
