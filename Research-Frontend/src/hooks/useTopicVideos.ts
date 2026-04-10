import { useEffect, useMemo, useState } from "react";
import { getUserFacingErrorMessage } from "@/lib/errorMessage";
import type { BackendVideo, Video } from "@/types/research";

const fallbackThumbnail =
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&q=80";

const mapBackendVideo = (backendVideo: BackendVideo): Video => {
  const createdYear = Number.isNaN(Date.parse(backendVideo.created_at))
    ? new Date().getFullYear()
    : new Date(backendVideo.created_at).getFullYear();
  const isImage = backendVideo.mime_type.startsWith("image/");

  return {
    id: backendVideo.id,
    communityFieldId: backendVideo.community_field_id,
    title: backendVideo.original_name || "Untitled media",
    description: "",
    duration: "00:00",
    year: createdYear,
    thumbnail: isImage ? backendVideo.url : backendVideo.thumbnail_url || fallbackThumbnail,
    mediaUrl: backendVideo.url,
    mediaType: isImage ? "image" : "video",
    mimeType: backendVideo.mime_type,
    tags: [],
  };
};

export const useTopicVideos = (topicId?: string) => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!topicId) {
      setVideos([]);
      setLoading(false);
      setError(null);
      return;
    }

    let isActive = true;
    setLoading(true);
    setError(null);

    const url = `${apiBaseUrl}/api/videos/community-field/${encodeURIComponent(topicId)}`;

    fetch(url)
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body?.error || "Failed to fetch videos");
        }
        return response.json();
      })
      .then((data) => {
        if (!isActive) return;
        const mapped = (data.videos || []).map(mapBackendVideo);
        setVideos(mapped);
      })
      .catch((fetchError) => {
        if (!isActive) return;
        setError(getUserFacingErrorMessage(fetchError, "Unable to load media for this section."));
        setVideos([]);
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl, topicId]);

  return { videos, loading, error };
};
