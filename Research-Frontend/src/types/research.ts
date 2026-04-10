export type Location = {
  id: string;
  title: string;
  description: string | null;
};

export type Community = {
  id: string;
  locationId: string;
  title: string;
  description: string | null;
};

export type Field = {
  id: string;
  title: string;
  description: string | null;
};

export type CommunityField = {
  id: string;
  communityId: string;
  fieldId: string;
  locationId: string;
  title: string;
  description: string | null;
  locationTitle: string;
  communityTitle: string;
  fieldDescription: string | null;
  mediaCount: number;
};

export type Video = {
  id: string;
  communityFieldId: string | null;
  title: string;
  description: string;
  duration: string;
  year: number;
  thumbnail: string;
  mediaUrl: string;
  mediaType: "video" | "image";
  mimeType: string;
  tags: string[];
};

export type FellowVideo = {
  id: string;
  filename: string;
  original_name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  thumbnail_url?: string;
  url: string;
  created_at?: string;
};

export type FellowResearcher = {
  id: string;
  name: string;
  role: string | null;
  affiliation: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  media: FellowVideo[];
};

export type BackendLocation = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type BackendCommunity = {
  id: string;
  location_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type BackendField = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type BackendCommunityField = {
  id: string;
  community_id: string;
  field_id: string;
  description: string | null;
  created_at: string;
  location_id: string;
  location_name: string;
  community_name: string;
  field_name: string;
  field_description: string | null;
  media_count: number;
};

export type BackendVideo = {
  id: string;
  community_field_id: string | null;
  original_name: string;
  url: string;
  is_hero?: boolean;
  is_intro?: boolean;
  thumbnail_url?: string;
  created_at: string;
  mime_type: string;
  size_bytes: number;
};
