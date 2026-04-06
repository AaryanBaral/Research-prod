export type Category = {
  id: string;
  title: string;
  description: string | null;
};

export type Topic = {
  id: string;
  categoryId: string;
  title: string;
  description: string | null;
};

export type Subtopic = {
  id: string;
  topicId: string;
  title: string;
  description: string | null;
  hasAnimatedDocs: boolean;
};

export type ResearchTopic = Topic | Subtopic;

export type Video = {
  id: string;
  topicId: string | null;
  title: string;
  description: string;
  duration: string;
  year: number;
  thumbnail: string;
  mediaUrl: string;
  mediaType: "video" | "image";
  tags: string[];
};

export type FellowVideo = {
  filename: string;
  original_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  thumbnail_url?: string;
  url: string;
};

export type FellowResearcher = {
  id: string;
  name: string;
  role: string | null;
  affiliation: string | null;
  bio: string | null;
  avatar_url: string | null;
  video_id: string | null;
  created_at: string;
  video?: FellowVideo | null;
};

export type BackendCategory = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type BackendTopic = {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type BackendSubtopic = {
  id: string;
  topic_id: string;
  name: string;
  description: string | null;
  has_animated_docs: boolean;
  created_at: string;
};

export type BackendVideo = {
  id: string;
  subtopic_id: string | null;
  original_name: string;
  url: string;
  is_hero?: boolean;
  thumbnail_url?: string;
  created_at: string;
  mime_type: string;
  size_bytes: number;
};
