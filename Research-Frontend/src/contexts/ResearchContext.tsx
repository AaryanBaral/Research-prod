import React, { createContext, useContext, useState, useCallback } from "react";
import type { CommunityField, FellowResearcher, Location, Video } from "@/types/research";

export type ExplorerSection = "none" | "researchers" | "topics";

interface ResearchContextType {
  selectedLocation: Location | null;
  selectedField: CommunityField | null;
  selectedFellow: FellowResearcher | null;
  selectedVideo: Video | null;
  activeExplorerSection: ExplorerSection;
  setSelectedLocation: (location: Location | null) => void;
  setSelectedField: (field: CommunityField | null) => void;
  setSelectedFellow: (fellow: FellowResearcher | null) => void;
  setSelectedVideo: (video: Video | null) => void;
  setActiveExplorerSection: (section: ExplorerSection) => void;
  clearSelection: () => void;
}

const ResearchContext = createContext<ResearchContextType | undefined>(undefined);

export const ResearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedField, setSelectedField] = useState<CommunityField | null>(null);
  const [selectedFellow, setSelectedFellow] = useState<FellowResearcher | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [activeExplorerSection, setActiveExplorerSection] = useState<ExplorerSection>("none");

  const clearSelection = useCallback(() => {
    setSelectedLocation(null);
    setSelectedField(null);
    setSelectedFellow(null);
    setSelectedVideo(null);
    setActiveExplorerSection("none");
  }, []);

  return (
    <ResearchContext.Provider
      value={{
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
        clearSelection,
      }}
    >
      {children}
    </ResearchContext.Provider>
  );
};

export const useResearch = (): ResearchContextType => {
  const context = useContext(ResearchContext);
  if (!context) {
    throw new Error("useResearch must be used within a ResearchProvider");
  }
  return context;
};
