import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useResearch } from "@/contexts/ResearchContext";
import { useTopicVideos } from "@/hooks/useTopicVideos";
import CinematicSidebar from "./CinematicSidebar";
import CinematicVideoGrid from "./CinematicVideoGrid";
import CinematicPlayer from "./CinematicPlayer";
import CinematicHero from "./CinematicHero";
import FellowsStrip from "./FellowsStrip";
import CinematicExplorerPanel from "./CinematicExplorerPanel";
import type { FellowResearcher, FellowVideo, Video } from "@/types/research";

type SidebarSection = "none" | "researchers" | "topics";

const toFellowVideo = (
  fellowId: string,
  fellowName: string,
  fellowVideo: FellowVideo,
): Video => ({
  id: `${fellowId}:${fellowVideo.filename}`,
  topicId: null,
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
  tags: [],
});

const CinematicHome = () => {
  const [activeSection, setActiveSection] = useState<SidebarSection>("none");
  const {
    selectedCategory,
    selectedTopic,
    selectedFellow,
    selectedVideo,
    setSelectedCategory,
    setSelectedTopic,
    setSelectedFellow,
    setSelectedVideo,
  } = useResearch();

  const { videos, loading, error } = useTopicVideos(selectedTopic?.id);
  const fellowVideos =
    selectedFellow?.video
      ? [toFellowVideo(selectedFellow.id, selectedFellow.name, selectedFellow.video)]
      : [];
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

  const handleSelectSection = (section: Exclude<SidebarSection, "none">) => {
    setActiveSection(section);
    setSelectedVideo(null);
    setSelectedCategory(null);
    setSelectedTopic(null);
    setSelectedFellow(null);
  };

  const handleSelectFellow = (fellow: FellowResearcher) => {
    setSelectedVideo(null);
    setSelectedCategory(null);
    setSelectedTopic(null);
    setSelectedFellow(fellow);
    setActiveSection("researchers");
  };

  const handleCloseExplorer = () => {
    setActiveSection("none");
    setSelectedCategory(null);
    setSelectedTopic(null);
    setSelectedFellow(null);
    setSelectedVideo(null);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {!selectedVideo && (
        <CinematicSidebar activeSection={activeSection} onSelectSection={handleSelectSection} />
      )}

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
                categoryTitle={selectedFellow ? "Fellow Researchers" : selectedCategory?.title}
                topicTitle={selectedFellow ? selectedFellow.name : selectedTopic?.title}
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
                  setActiveSection("researchers");
                }}
                backLabel="Back to Researchers"
              />
            </motion.div>
          ) : selectedTopic ? (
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
                  categoryTitle={selectedCategory?.title}
                  topicTitle={selectedTopic?.title}
                  onSelectVideo={setSelectedVideo}
                  onBack={() => {
                    setSelectedTopic(null);
                    setSelectedVideo(null);
                    setActiveSection("topics");
                  }}
                  backLabel="Back to Topics"
                />
              )}
            </motion.div>
          ) : activeSection !== "none" ? (
            <motion.div
              key={`explorer-${activeSection}`}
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
                section={activeSection}
                selectedFellowId={selectedFellow?.id}
                selectedTopicId={selectedTopic?.id}
                onSelectFellow={handleSelectFellow}
                onBackToHome={handleCloseExplorer}
                onSelectTopic={(category, topic) => {
                  setSelectedCategory(category);
                  setSelectedTopic(topic);
                  setSelectedFellow(null);
                  setSelectedVideo(null);
                  setActiveSection("topics");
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
              <FellowsStrip />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CinematicHome;
