import { useEffect, useMemo, useState } from "react";
import type {
  BackendCategory,
  BackendTopic,
  BackendSubtopic,
  Category,
  Topic,
  Subtopic,
} from "@/types/research";

const mapCategory = (category: BackendCategory): Category => ({
  id: category.id,
  title: category.name,
  description: category.description ?? null,
});

const mapTopic = (topic: BackendTopic): Topic => ({
  id: topic.id,
  categoryId: topic.category_id,
  title: topic.name,
  description: topic.description ?? null,
});

const mapSubtopic = (subtopic: BackendSubtopic): Subtopic => ({
  id: subtopic.id,
  topicId: subtopic.topic_id,
  title: subtopic.name,
  description: subtopic.description ?? null,
  hasAnimatedDocs: subtopic.has_animated_docs,
});

export const useResearchCatalog = () => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [categories, setCategories] = useState<Category[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    const fetchJson = async (endpoint: string) => {
      const response = await fetch(`${apiBaseUrl}${endpoint}`);
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to fetch catalog data");
      }
      return response.json();
    };

    Promise.all([
      fetchJson("/api/categories?limit=100"),
      fetchJson("/api/topics?limit=100"),
      fetchJson("/api/subtopics?limit=100"),
    ])
      .then(([categoriesResponse, topicsResponse, subtopicsResponse]) => {
        if (!isActive) return;
        setCategories((categoriesResponse.categories || []).map(mapCategory));
        setTopics((topicsResponse.topics || []).map(mapTopic));
        setSubtopics((subtopicsResponse.subtopics || []).map(mapSubtopic));
      })
      .catch((fetchError) => {
        if (!isActive) return;
        setError(fetchError instanceof Error ? fetchError.message : "Failed to load catalog");
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl]);

  return { categories, topics, subtopics, loading, error };
};
