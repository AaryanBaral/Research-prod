import React, { createContext, useContext, useState, useCallback } from "react";

interface AudioContextType {
  globalMuted: boolean;
  globalVolume: number;
  setGlobalMuted: (muted: boolean) => void;
  setGlobalVolume: (volume: number) => void;
  toggleMute: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [globalMuted, setGlobalMuted] = useState(true);
  const [globalVolume, setGlobalVolume] = useState(0.7);

  const toggleMute = useCallback(() => {
    setGlobalMuted((prev) => !prev);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        globalMuted,
        globalVolume,
        setGlobalMuted,
        setGlobalVolume,
        toggleMute,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = (): AudioContextType => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
};
