import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useFellows } from "@/hooks/useFellows";
import { useResearchCatalog } from "@/hooks/useResearchCatalog";
import type { Category, FellowResearcher, ResearchTopic, Topic } from "@/types/research";

type ExplorerSection = "researchers" | "topics";

type TopicViewLevel = "categories" | "topics" | "subtopics";

interface CinematicExplorerPanelProps {
  section: ExplorerSection;
  selectedTopicId?: string;
  selectedFellowId?: string;
  onSelectFellow: (fellow: FellowResearcher) => void;
  onSelectTopic: (category: Category, topic: ResearchTopic) => void;
  onBackToHome?: () => void;
}

const panelTitleBySection: Record<ExplorerSection, string> = {
  researchers: "Fellow Researchers",
  topics: "Research Topics",
};

const CinematicExplorerPanel = ({
  section,
  selectedTopicId,
  selectedFellowId,
  onSelectFellow,
  onSelectTopic,
  onBackToHome,
}: CinematicExplorerPanelProps) => {
  const { fellows, loading: loadingFellows, error: fellowError } = useFellows();
  const { categories, topics, subtopics, loading, error } = useResearchCatalog();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedTopicIdForSubtopics, setSelectedTopicIdForSubtopics] = useState<string | null>(null);

  useEffect(() => {
    setSelectedCategoryId(null);
    setSelectedTopicIdForSubtopics(null);
  }, [section]);

  const currentCategory = useMemo(
    () => categories.find((category) => category.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId]
  );

  const currentTopic = useMemo(
    () => topics.find((topic) => topic.id === selectedTopicIdForSubtopics) ?? null,
    [topics, selectedTopicIdForSubtopics]
  );

  const visibleTopics = useMemo(
    () => topics.filter((topic) => topic.categoryId === selectedCategoryId),
    [topics, selectedCategoryId]
  );

  const visibleSubtopics = useMemo(
    () => subtopics.filter((subtopic) => subtopic.topicId === selectedTopicIdForSubtopics),
    [subtopics, selectedTopicIdForSubtopics]
  );

  useEffect(() => {
    if (selectedCategoryId && !categories.some((category) => category.id === selectedCategoryId)) {
      setSelectedCategoryId(null);
    }
  }, [categories, selectedCategoryId]);

  useEffect(() => {
    if (
      selectedTopicIdForSubtopics &&
      !topics.some((topic) => topic.id === selectedTopicIdForSubtopics)
    ) {
      setSelectedTopicIdForSubtopics(null);
    }
  }, [topics, selectedTopicIdForSubtopics]);

  const topicLevel: TopicViewLevel = !selectedCategoryId
    ? "categories"
    : !selectedTopicIdForSubtopics
      ? "topics"
      : "subtopics";

  const handleTopicClick = (topic: Topic) => {
    const topicSubtopics = subtopics.filter((subtopic) => subtopic.topicId === topic.id);
    if (!currentCategory) return;

    if (topicSubtopics.length > 0) {
      setSelectedTopicIdForSubtopics(topic.id);
      return;
    }

    onSelectTopic(currentCategory, topic);
  };

  const handleBack = () => {
    if (topicLevel === "subtopics") {
      setSelectedTopicIdForSubtopics(null);
      return;
    }

    if (topicLevel === "topics") {
      setSelectedCategoryId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="border-b border-border/70 px-4 md:px-6 py-4 flex items-center gap-3">
        {onBackToHome && (
          <button
            onClick={onBackToHome}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        {section === "topics" && topicLevel !== "categories" && (
          <button
            onClick={handleBack}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <div>
          <h2 className="font-display text-xl tracking-wide text-foreground">
            {panelTitleBySection[section]}
          </h2>
          {section === "topics" && (
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-1">
              {topicLevel === "categories" && "Select a category"}
              {topicLevel === "topics" && currentCategory?.title}
              {topicLevel === "subtopics" && currentTopic?.title}
            </p>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 md:p-4 space-y-2">
          {section === "researchers" && (
            <>
              {loadingFellows && (
                <div className="text-sm text-muted-foreground px-2 py-2">Loading researchers...</div>
              )}
              {fellowError && !loadingFellows && (
                <div className="text-sm text-destructive px-2 py-2">{fellowError}</div>
              )}
              {!loadingFellows &&
                !fellowError &&
                fellows.map((fellow) => (
                  <button
                    key={fellow.id}
                    onClick={() => onSelectFellow(fellow)}
                    className={cn(
                      "w-full text-left rounded-lg border px-4 py-3 transition-colors",
                      selectedFellowId === fellow.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card/30 text-foreground hover:bg-muted/40"
                    )}
                  >
                    <p className="text-sm font-medium">{fellow.name}</p>
                    {fellow.affiliation && (
                      <p className="text-xs text-muted-foreground mt-1">{fellow.affiliation}</p>
                    )}
                  </button>
                ))}
            </>
          )}

          {section === "topics" && (
            <>
              {loading && <div className="text-sm text-muted-foreground px-2 py-2">Loading topics...</div>}
              {error && !loading && <div className="text-sm text-destructive px-2 py-2">{error}</div>}

              {!loading && !error && topicLevel === "categories" && (
                <>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategoryId(category.id)}
                      className="w-full text-left rounded-lg border border-border bg-card/30 px-4 py-3 hover:bg-muted/40 transition-colors flex items-center justify-between"
                    >
                      <span className="text-sm font-medium text-foreground">{category.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  ))}
                </>
              )}

              {!loading && !error && topicLevel === "topics" && (
                <>
                  {visibleTopics.length === 0 && (
                    <div className="text-sm text-muted-foreground px-2 py-2">
                      No topics found in this category.
                    </div>
                  )}
                  {visibleTopics.map((topic) => {
                    const hasSubtopics = subtopics.some((subtopic) => subtopic.topicId === topic.id);
                    return (
                      <button
                        key={topic.id}
                        onClick={() => handleTopicClick(topic)}
                        className={cn(
                          "w-full text-left rounded-lg border px-4 py-3 hover:bg-muted/40 transition-colors flex items-center justify-between",
                          selectedTopicId === topic.id
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card/30 text-foreground"
                        )}
                      >
                        <span className="text-sm font-medium">{topic.title}</span>
                        {hasSubtopics && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                      </button>
                    );
                  })}
                </>
              )}

              {!loading && !error && topicLevel === "subtopics" && (
                <>
                  {visibleSubtopics.length === 0 && (
                    <div className="text-sm text-muted-foreground px-2 py-2">
                      No subtopics found in this topic.
                    </div>
                  )}
                  {visibleSubtopics.map((subtopic) => (
                    <button
                      key={subtopic.id}
                      onClick={() => {
                        if (!currentCategory) return;
                        onSelectTopic(currentCategory, subtopic);
                      }}
                      className={cn(
                        "w-full text-left rounded-lg border px-4 py-3 hover:bg-muted/40 transition-colors",
                        selectedTopicId === subtopic.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card/30 text-foreground"
                      )}
                    >
                      <span className="text-sm font-medium">{subtopic.title}</span>
                    </button>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default CinematicExplorerPanel;
