import { useEffect, useMemo, useState } from "react";
import { getUserFacingErrorMessage } from "@/lib/errorMessage";

export type GalleryCategory = {
  id: string;
  name: string;
  description: string | null;
};

export type GalleryMediaItem = {
  id: string;
  category_id: string | null;
  category_name?: string | null;
  name: string;
  description: string | null;
  media_type: "image" | "video";
  media_url: string;
  thumbnail_url: string | null;
};

const fallbackCategories: GalleryCategory[] = [
  { id: "fieldwork", name: "Fieldwork", description: "Community and terrain documentation" },
  { id: "dialogue", name: "Dialogue", description: "Meetings and storytelling circles" },
  { id: "method", name: "Methods", description: "Participatory tools and facilitation" },
];

const fallbackMedia: GalleryMediaItem[] = [
  {
    id: "g1",
    category_id: "fieldwork",
    category_name: "Fieldwork",
    name: "Mustang Valley Morning",
    description: "Early field observations in mountain communities.",
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1400&q=80",
    thumbnail_url: null,
  },
  {
    id: "g2",
    category_id: "fieldwork",
    category_name: "Fieldwork",
    name: "River Edge Notes",
    description: "Field journaling and environmental mapping.",
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1493244040629-496f6d136cc3?w=1400&q=80",
    thumbnail_url: null,
  },
  {
    id: "g3",
    category_id: "dialogue",
    category_name: "Dialogue",
    name: "Community Reflection Circle",
    description: "Participatory reflection and story-sharing session.",
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1400&q=80",
    thumbnail_url: null,
  },
  {
    id: "g4",
    category_id: "method",
    category_name: "Methods",
    name: "Training Moment",
    description: "Hands-on practical facilitation.",
    media_type: "video",
    media_url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    thumbnail_url: "https://images.unsplash.com/photo-1509023464722-18d996393ca8?w=1400&q=80",
  },
  {
    id: "g5",
    category_id: "method",
    category_name: "Methods",
    name: "Visual Mapping Wall",
    description: "Policy and impact mapping visuals.",
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1400&q=80",
    thumbnail_url: null,
  },
  {
    id: "g6",
    category_id: "dialogue",
    category_name: "Dialogue",
    name: "Dialogue in Motion",
    description: "Scene from group exchange.",
    media_type: "video",
    media_url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm",
    thumbnail_url: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1400&q=80",
  },
];

export const useGalleryMedia = () => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [categories, setCategories] = useState<GalleryCategory[]>(fallbackCategories);
  const [media, setMedia] = useState<GalleryMediaItem[]>(fallbackMedia);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch(`${apiBaseUrl}/api/gallery-categories?limit=100`),
      fetch(`${apiBaseUrl}/api/gallery-media?limit=200`),
    ])
      .then(async ([categoryRes, mediaRes]) => {
        if (!categoryRes.ok || !mediaRes.ok) {
          throw new Error("Failed to fetch gallery data");
        }

        const categoryData = await categoryRes.json();
        const mediaData = await mediaRes.json();

        if (!isActive) return;

        const fetchedCategories = (categoryData.categories || []) as GalleryCategory[];
        const fetchedMedia = (mediaData.media || []) as GalleryMediaItem[];

        if (fetchedCategories.length > 0) {
          setCategories(fetchedCategories);
        }
        if (fetchedMedia.length > 0) {
          setMedia(fetchedMedia);
        }
      })
      .catch((fetchError) => {
        if (!isActive) return;
        setError(getUserFacingErrorMessage(fetchError, "Unable to load the gallery right now."));
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl]);

  return { categories, media, loading, error };
};
