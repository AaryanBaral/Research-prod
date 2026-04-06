import { Volume2, VolumeX, Volume1 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useAudio } from "@/contexts/AudioContext";
import { cn } from "@/lib/utils";

const GlobalAudioControl = () => {
  const { globalMuted, globalVolume, toggleMute, setGlobalVolume } = useAudio();
  const [showSlider, setShowSlider] = useState(false);

  const getVolumeIcon = () => {
    if (globalMuted || globalVolume === 0) return VolumeX;
    if (globalVolume < 0.5) return Volume1;
    return Volume2;
  };

  const VolumeIcon = getVolumeIcon();

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleMute}
        className={cn(
          "p-2 rounded-lg transition-colors",
          globalMuted
            ? "bg-muted text-muted-foreground hover:bg-muted/80"
            : "bg-primary/10 text-primary hover:bg-primary/20"
        )}
        aria-label={globalMuted ? "Unmute" : "Mute"}
      >
        <VolumeIcon className="w-5 h-5" />
      </motion.button>

      <AnimatePresence>
        {showSlider && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            className="overflow-hidden ml-2"
          >
            <div className="flex items-center gap-2 px-3 py-1 bg-card rounded-lg border border-border/50">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={globalMuted ? 0 : globalVolume}
                onChange={(e) => {
                  const value = parseFloat(e.target.value);
                  setGlobalVolume(value);
                  if (value > 0 && globalMuted) {
                    toggleMute();
                  }
                }}
                className="w-20 h-1 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
              />
              <span className="text-xs text-muted-foreground w-8">
                {Math.round((globalMuted ? 0 : globalVolume) * 100)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GlobalAudioControl;
