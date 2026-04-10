CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS locations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS communities (
  id TEXT PRIMARY KEY,
  location_id TEXT NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (location_id, name)
);

CREATE INDEX IF NOT EXISTS communities_location_id_idx ON communities(location_id);

CREATE TABLE IF NOT EXISTS fields (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS community_fields (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_id TEXT NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
  field_id TEXT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (community_id, field_id)
);

CREATE INDEX IF NOT EXISTS community_fields_community_id_idx
  ON community_fields(community_id);
CREATE INDEX IF NOT EXISTS community_fields_field_id_idx
  ON community_fields(field_id);

CREATE TABLE IF NOT EXISTS field_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  field_id TEXT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS field_documents_field_id_idx
  ON field_documents(field_id);

CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  community_field_id UUID REFERENCES community_fields(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  original_name TEXT NOT NULL,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Single global hero video flag. A partial unique index (below)
  -- ensures only one row can have is_hero = TRUE.
  is_hero BOOLEAN NOT NULL DEFAULT FALSE,
  -- Single global intro video flag for the landing-page bumper.
  is_intro BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS videos_community_field_id_idx ON videos(community_field_id);

-- Ensure there is at most one hero video across the whole table
CREATE UNIQUE INDEX IF NOT EXISTS one_global_hero_video
  ON videos ((is_hero))
  WHERE is_hero;

CREATE UNIQUE INDEX IF NOT EXISTS one_global_intro_video
  ON videos ((is_intro))
  WHERE is_intro;

-- Simple table for "fellow researchers" / research fellowships
CREATE TABLE IF NOT EXISTS research_fellows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT,
  affiliation TEXT,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS research_fellow_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fellow_id UUID NOT NULL REFERENCES research_fellows(id) ON DELETE CASCADE,
  video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fellow_id, video_id)
);

CREATE INDEX IF NOT EXISTS research_fellow_media_fellow_id_idx ON research_fellow_media(fellow_id);
CREATE INDEX IF NOT EXISTS research_fellow_media_video_id_idx ON research_fellow_media(video_id);

CREATE TABLE IF NOT EXISTS gallery_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id TEXT REFERENCES gallery_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  media_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS gallery_media_category_id_idx ON gallery_media(category_id);
CREATE INDEX IF NOT EXISTS gallery_media_media_type_idx ON gallery_media(media_type);
CREATE INDEX IF NOT EXISTS gallery_media_name_idx ON gallery_media(name);
