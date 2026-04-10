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
    title: backendVideo.original_name || "Featured media",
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

export const useHeroVideo = () => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    const url = `${apiBaseUrl}/api/videos/hero`;

    fetch(url)
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body?.error || "Failed to fetch hero video");
        }
        return response.json();
      })
      .then((data) => {
        if (!isActive) return;
        if (!data.video) {
          setVideo(null);
          return;
        }
        setVideo(mapBackendVideo(data.video as BackendVideo));
      })
      .catch((fetchError) => {
        if (!isActive) return;
        setError(getUserFacingErrorMessage(fetchError, "Unable to load the featured video."));
        setVideo(null);
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl]);

  return { video, loading, error };
};
