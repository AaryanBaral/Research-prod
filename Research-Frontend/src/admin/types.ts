export type Location = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Community = {
  id: string;
  location_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Field = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Document = {
  id: string;
  field_id: string;
  title: string;
  url: string;
  description: string | null;
  created_at: string;
};

export type CommunityField = {
  id: string;
  community_id: string;
  field_id: string;
  description: string | null;
  created_at: string;
  community_name: string;
  field_name: string;
  field_description: string | null;
  location_id: string;
  location_name: string;
  media_count: number;
};

export type Video = {
  id: string;
  community_field_id: string | null;
  original_name: string;
  url: string;
  thumbnail_url?: string;
  is_hero?: boolean;
  is_intro?: boolean;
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
  created_at: string;
  media: Array<{
    id: string;
    filename: string;
    original_name: string;
    storage_path: string;
    mime_type: string;
    size_bytes: number;
    thumbnail_url?: string;
    url: string;
    created_at?: string;
  }>;
};

export type SectionKey =
  | "locations"
  | "communities"
  | "fields"
  | "homepage-media"
  | "fellows";
