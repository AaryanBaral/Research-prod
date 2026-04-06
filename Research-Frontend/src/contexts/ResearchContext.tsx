import React, { createContext, useContext, useState, useCallback } from "react";
import type { Video, ResearchTopic, Category, FellowResearcher } from "@/types/research";

interface ResearchContextType {
  selectedCategory: Category | null;
  selectedTopic: ResearchTopic | null;
  selectedFellow: FellowResearcher | null;
  selectedVideo: Video | null;
  setSelectedCategory: (category: Category | null) => void;
  setSelectedTopic: (topic: ResearchTopic | null) => void;
  setSelectedFellow: (fellow: FellowResearcher | null) => void;
  setSelectedVideo: (video: Video | null) => void;
  clearSelection: () => void;
}

const ResearchContext = createContext<ResearchContextType | undefined>(undefined);

export const ResearchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic | null>(null);
  const [selectedFellow, setSelectedFellow] = useState<FellowResearcher | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  const clearSelection = useCallback(() => {
    setSelectedCategory(null);
    setSelectedTopic(null);
    setSelectedFellow(null);
    setSelectedVideo(null);
  }, []);

  return (
    <ResearchContext.Provider
      value={{
        selectedCategory,
        selectedTopic,
        selectedFellow,
        selectedVideo,
        setSelectedCategory,
        setSelectedTopic,
        setSelectedFellow,
        setSelectedVideo,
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
