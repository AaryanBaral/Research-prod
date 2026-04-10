import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useFellows } from "@/hooks/useFellows";
import { useResearchCatalog } from "@/hooks/useResearchCatalog";
import type { Community, CommunityField, FellowResearcher, Location } from "@/types/research";

type ExplorerSection = "researchers" | "topics";

type TopicViewLevel = "locations" | "communities" | "fields";

interface CinematicExplorerPanelProps {
  section: ExplorerSection;
  selectedTopicId?: string;
  selectedFellowId?: string;
  onSelectFellow: (fellow: FellowResearcher) => void;
  onSelectTopic: (location: Location, field: CommunityField) => void;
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
  const { locations, communities, communityFields, loading, error } = useResearchCatalog();
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [selectedCommunityId, setSelectedCommunityId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedLocationId(null);
    setSelectedCommunityId(null);
  }, [section]);

  const currentLocation = useMemo(
    () => locations.find((location) => location.id === selectedLocationId) ?? null,
    [locations, selectedLocationId]
  );

  const currentCommunity = useMemo(
    () => communities.find((community) => community.id === selectedCommunityId) ?? null,
    [communities, selectedCommunityId]
  );

  const visibleCommunities = useMemo(
    () => communities.filter((community) => community.locationId === selectedLocationId),
    [communities, selectedLocationId]
  );

  const visibleFields = useMemo(
    () => communityFields.filter((communityField) => communityField.communityId === selectedCommunityId),
    [communityFields, selectedCommunityId]
  );

  useEffect(() => {
    if (selectedLocationId && !locations.some((location) => location.id === selectedLocationId)) {
      setSelectedLocationId(null);
    }
  }, [locations, selectedLocationId]);

  useEffect(() => {
    if (selectedCommunityId && !communities.some((community) => community.id === selectedCommunityId)) {
      setSelectedCommunityId(null);
    }
  }, [communities, selectedCommunityId]);

  const topicLevel: TopicViewLevel = !selectedLocationId
    ? "locations"
    : !selectedCommunityId
      ? "communities"
      : "fields";

  const handleCommunityClick = (community: Community) => {
    setSelectedCommunityId(community.id);
  };

  const handleBack = () => {
    if (topicLevel === "fields") {
      setSelectedCommunityId(null);
      return;
    }

    if (topicLevel === "communities") {
      setSelectedLocationId(null);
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
        {section === "topics" && topicLevel !== "locations" && (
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
              {topicLevel === "locations" && "Select a location"}
              {topicLevel === "communities" && currentLocation?.title}
              {topicLevel === "fields" && currentCommunity?.title}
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

              {!loading && !error && topicLevel === "locations" && (
                <>
                  {locations.map((location) => (
                    <button
                      key={location.id}
                      onClick={() => setSelectedLocationId(location.id)}
                      className="w-full text-left rounded-lg border border-border bg-card/30 px-4 py-3 hover:bg-muted/40 transition-colors flex items-center justify-between"
                    >
                      <span className="text-sm font-medium text-foreground">{location.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  ))}
                </>
              )}

              {!loading && !error && topicLevel === "communities" && (
                <>
                  {visibleCommunities.length === 0 && (
                    <div className="text-sm text-muted-foreground px-2 py-2">
                      No communities found in this location.
                    </div>
                  )}
                  {visibleCommunities.map((community) => (
                    <button
                      key={community.id}
                      onClick={() => handleCommunityClick(community)}
                      className="w-full text-left rounded-lg border px-4 py-3 hover:bg-muted/40 transition-colors flex items-center justify-between border-border bg-card/30 text-foreground"
                    >
                      <span className="text-sm font-medium">{community.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  ))}
                </>
              )}

              {!loading && !error && topicLevel === "fields" && (
                <>
                  {visibleFields.length === 0 && (
                    <div className="text-sm text-muted-foreground px-2 py-2">
                      No fields found in this community.
                    </div>
                  )}
                  {visibleFields.map((communityField) => (
                    <button
                      key={communityField.id}
                      onClick={() => {
                        if (!currentLocation) return;
                        onSelectTopic(currentLocation, communityField);
                      }}
                      className={cn(
                        "w-full text-left rounded-lg border px-4 py-3 hover:bg-muted/40 transition-colors",
                        selectedTopicId === communityField.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card/30 text-foreground"
                      )}
                    >
                      <span className="text-sm font-medium">{communityField.title}</span>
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
