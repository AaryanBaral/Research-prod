import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import type { Video } from "@/types/research";

interface CinematicVideoGridProps {
  videos: Video[];
  onSelectVideo: (video: Video) => void;
  categoryTitle?: string;
  topicTitle?: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
}

const CinematicVideoGrid = ({
  videos,
  onSelectVideo,
  categoryTitle,
  topicTitle,
  subtitle,
  onBack,
  backLabel = "Back",
}: CinematicVideoGridProps) => {
  if (videos.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground p-6 md:p-8">
        No media available for this field.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Topic Header */}
      {categoryTitle && topicTitle && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pt-4 md:px-8 md:pt-6"
        >
          {onBack && (
            <button
              onClick={onBack}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {backLabel}
            </button>
          )}
          <p className="text-primary text-sm mb-1">Location: {categoryTitle}</p>
          <h1 className="font-display text-3xl md:text-4xl text-foreground tracking-wider">
            {topicTitle}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">Community: {subtitle}</p>}
        </motion.div>
      )}

      {/* Video Grid - Cinematic Tiled Layout with padding, no background */}
      <div className="flex-1 p-4 md:p-8 overflow-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-[1px] bg-border/30">
          {videos.map((video, index) => (
            <motion.button
              key={video.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              onClick={() => onSelectVideo(video)}
              className="relative aspect-[4/3] overflow-hidden bg-background group"
            >
              {/* Thumbnail */}
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              
              {/* Hover Overlay - minimal */}
              <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors duration-300" />
              
              {/* Title on hover only */}
              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <p className="text-sm text-foreground font-medium line-clamp-2">
                  {video.title}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CinematicVideoGrid;
