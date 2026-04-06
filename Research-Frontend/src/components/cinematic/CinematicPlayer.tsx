import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, FileText, X, Info } from "lucide-react";
import type { Video } from "@/types/research";
import { useAudio } from "@/contexts/AudioContext";
import { useMenu } from "@/contexts/MenuContext";
import DocumentDrawer from "@/components/video/DocumentDrawer";

interface CinematicPlayerProps {
  video: Video;
  categoryTitle?: string;
  topicTitle?: string;
  onSelectVideo: (video: Video) => void;
  onClose: () => void;
}

const CinematicPlayer = ({ video, categoryTitle, topicTitle, onSelectVideo: _onSelectVideo, onClose }: CinematicPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [documentsOpen, setDocumentsOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout>();
  const { globalMuted, globalVolume } = useAudio();
  const { closeSidebar } = useMenu();

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = globalMuted;
      videoRef.current.volume = globalVolume;
    }
  }, [globalMuted, globalVolume]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [video.id]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {
          setIsPlaying(false);
        });
        // Ensure the topics sidebar/menu is closed when playback starts
        closeSidebar();
      }
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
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

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Mock documents
  const mockDocuments = [
    { id: "1", title: "Research Notes", url: "#", type: "PDF" },
    { id: "2", title: "Interview Transcript", url: "#", type: "PDF" },
  ];

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden">
      {/* Main Video Area */}
      <div 
        className="relative flex-shrink-0 bg-black"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        <div className="aspect-video w-full h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)]">
          <video
            ref={videoRef}
            src={video.mediaUrl}
            poster={video.thumbnail}
            className="w-full h-full object-contain"
            loop
            playsInline
            autoPlay
            muted={globalMuted}
            onClick={togglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
          />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/50 hover:bg-background/80 flex items-center justify-center transition-colors z-20"
        >
          <X className="w-5 h-5 text-foreground" />
        </button>

        {/* Video Info Overlay - Top Left */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-background/80 to-transparent z-10"
            >
              <h1 className="font-display text-3xl md:text-4xl text-foreground tracking-wider mb-1">
                {video.title}
              </h1>
              <p className="text-primary text-sm">
                Topic: {categoryTitle} / {topicTitle}
              </p>
              <button className="flex items-center gap-1.5 text-muted-foreground text-sm mt-2 hover:text-foreground transition-colors">
                <Info className="w-4 h-4" />
                About this video
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Play/Pause Center Button */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
            >
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={togglePlay}
                className="pointer-events-auto w-16 h-16 rounded-full bg-foreground/20 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-foreground/30 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7" />
                ) : (
                  <Play className="w-7 h-7 ml-1" />
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Controls */}
        <AnimatePresence>
          {showControls && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/80 to-transparent z-10"
            >
              {/* Progress Bar */}
              <div className="relative h-1 bg-muted/50 rounded-full mb-3 cursor-pointer group">
                <div 
                  className="absolute h-full bg-primary rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
                <div 
                  className="absolute w-3 h-3 bg-primary rounded-full -top-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `${progress}%`, transform: 'translateX(-50%)' }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button onClick={togglePlay} className="text-foreground hover:text-primary transition-colors">
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <span className="text-sm text-muted-foreground">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setDocumentsOpen(true)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Documents
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Playlist / related videos section intentionally removed for a cleaner full-screen experience */}

      {/* Documents Drawer */}
      <DocumentDrawer
        isOpen={documentsOpen}
        onClose={() => setDocumentsOpen(false)}
        videoTitle={video.title}
        documents={mockDocuments}
      />
    </div>
  );
};

export default CinematicPlayer;
