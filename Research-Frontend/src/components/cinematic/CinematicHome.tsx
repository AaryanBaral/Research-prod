import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useResearch } from "@/contexts/ResearchContext";
import { useTopicVideos } from "@/hooks/useTopicVideos";
import CinematicVideoGrid from "./CinematicVideoGrid";
import CinematicPlayer from "./CinematicPlayer";
import CinematicHero from "./CinematicHero";
import CinematicExplorerPanel from "./CinematicExplorerPanel";
import type { FellowResearcher, FellowVideo, Video } from "@/types/research";

const toFellowVideo = (
  fellowId: string,
  fellowName: string,
  fellowVideo: FellowVideo,
): Video => ({
  id: `${fellowId}:${fellowVideo.filename}`,
  communityFieldId: null,
  title: fellowVideo.original_name || `${fellowName} media`,
  description: "",
  duration: "00:00",
  year: new Date().getFullYear(),
  thumbnail: fellowVideo.mime_type.startsWith("image/")
    ? fellowVideo.url
    : fellowVideo.thumbnail_url ||
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80",
  mediaUrl: fellowVideo.url,
  mediaType: fellowVideo.mime_type.startsWith("image/") ? "image" : "video",
  mimeType: fellowVideo.mime_type,
  tags: [],
});

const CinematicHome = () => {
  const {
    selectedLocation,
    selectedField,
    selectedFellow,
    selectedVideo,
    activeExplorerSection,
    setSelectedLocation,
    setSelectedField,
    setSelectedFellow,
    setSelectedVideo,
    setActiveExplorerSection,
  } = useResearch();

  const { videos, loading, error } = useTopicVideos(selectedField?.id);
  const fellowVideos = (selectedFellow?.media || []).map((item) =>
    toFellowVideo(selectedFellow!.id, selectedFellow!.name, item)
  );
  const selectedImage = selectedVideo?.mediaType === "image" ? selectedVideo : null;

  useEffect(() => {
    if (!selectedImage) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVideo(null);
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedImage, setSelectedVideo]);

  const handleClosePlayer = () => {
    setSelectedVideo(null);
  };

  const handleSelectFellow = (fellow: FellowResearcher) => {
    setSelectedVideo(null);
    setSelectedLocation(null);
    setSelectedField(null);
    setSelectedFellow(fellow);
    setActiveExplorerSection("researchers");
  };

  const handleCloseExplorer = () => {
    setActiveExplorerSection("none");
    setSelectedLocation(null);
    setSelectedField(null);
    setSelectedFellow(null);
    setSelectedVideo(null);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnimatePresence mode="wait">
          {selectedVideo && selectedVideo.mediaType === "video" ? (
            <motion.div
              key="player"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <CinematicPlayer
                video={selectedVideo}
                categoryTitle={selectedFellow ? "Fellow Researchers" : selectedLocation?.title}
                topicTitle={selectedFellow ? selectedFellow.name : selectedField?.title}
                onSelectVideo={setSelectedVideo}
                onClose={handleClosePlayer}
              />
            </motion.div>
          ) : selectedImage ? (
            <motion.div
              key="image-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-8"
              onClick={handleClosePlayer}
            >
              <button
                onClick={handleClosePlayer}
                className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                aria-label="Close image"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={selectedImage.mediaUrl}
                alt={selectedImage.title}
                className="max-h-full max-w-full rounded-lg object-contain"
                onClick={(event) => event.stopPropagation()}
              />
            </motion.div>
          ) : selectedFellow ? (
            <motion.div
              key="fellow-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <CinematicVideoGrid
                videos={fellowVideos}
                categoryTitle="Fellow Researchers"
                topicTitle={selectedFellow.name}
                onSelectVideo={setSelectedVideo}
                onBack={() => {
                  setSelectedFellow(null);
                  setSelectedVideo(null);
                  setActiveExplorerSection("researchers");
                }}
                backLabel="Back to Researchers"
              />
            </motion.div>
          ) : selectedField ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {loading ? (
                <div className="flex-1 flex items-center justify-center text-muted-foreground p-6 md:p-8">
                  Loading media...
                </div>
              ) : error ? (
                <div className="flex-1 flex items-center justify-center text-muted-foreground p-6 md:p-8">
                  {error}
                </div>
              ) : (
                <CinematicVideoGrid
                  videos={videos}
                  categoryTitle={selectedLocation?.title}
                  topicTitle={selectedField.title}
                  subtitle={selectedField.communityTitle}
                  onSelectVideo={setSelectedVideo}
                  onBack={() => {
                    setSelectedField(null);
                    setSelectedVideo(null);
                    setActiveExplorerSection("topics");
                  }}
                  backLabel="Back to Fields"
                />
              )}
            </motion.div>
          ) : activeExplorerSection !== "none" ? (
            <motion.div
              key={`explorer-${activeExplorerSection}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative flex-1 flex flex-col overflow-hidden"
            >
              <button
                onClick={handleCloseExplorer}
                className="absolute right-4 top-4 z-20 rounded-full bg-background/70 p-2 text-foreground hover:bg-background"
                aria-label="Close list panel"
              >
                <X className="h-4 w-4" />
              </button>
              <CinematicExplorerPanel
                section={activeExplorerSection}
                selectedFellowId={selectedFellow?.id}
                selectedTopicId={selectedField?.id}
                onSelectFellow={handleSelectFellow}
                onBackToHome={handleCloseExplorer}
                onSelectTopic={(location, field) => {
                  setSelectedLocation(location);
                  setSelectedField(field);
                  setSelectedFellow(null);
                  setSelectedVideo(null);
                  setActiveExplorerSection("topics");
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <CinematicHero />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CinematicHome;
