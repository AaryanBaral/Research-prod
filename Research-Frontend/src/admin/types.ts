export type Category = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Topic = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Subtopic = {
  id: string;
  topic_id: string;
  name: string;
  description: string | null;
  has_animated_docs: boolean;
  created_at: string;
};

export type Document = {
  id: string;
  subtopic_id: string;
  title: string;
  url: string;
  description: string | null;
  created_at: string;
};

export type Video = {
  id: string;
  subtopic_id: string | null;
  original_name: string;
  url: string;
  thumbnail_url?: string;
  is_hero?: boolean;
  created_at: string;
  mime_type: string;
  size_bytes: number;
};

export type Fellow = {
  id: string;
  name: string;
  role: string | null;
  affiliation: string | null;
  bio: string | null;
  avatar_url: string | null;
  video_id: string | null;
  created_at: string;
  video?: {
    filename: string;
    original_name: string;
    storage_path: string;
    mime_type: string;
    size_bytes: number;
    thumbnail_url?: string;
    url: string;
  } | null;
};

export type SectionKey = "categories" | "topics" | "subtopics" | "documents" | "hero-and-fellows";
