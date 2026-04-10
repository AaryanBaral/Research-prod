DROP TABLE IF EXISTS subtopic_documents CASCADE;
DROP TABLE IF EXISTS subtopics CASCADE;
DROP TABLE IF EXISTS topics CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

DROP INDEX IF EXISTS videos_subtopic_id_idx;

ALTER TABLE videos DROP COLUMN IF EXISTS subtopic_id;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS community_field_id UUID;

DROP TABLE IF EXISTS field_documents CASCADE;
DROP TABLE IF EXISTS community_fields CASCADE;
DROP TABLE IF EXISTS fields CASCADE;
DROP TABLE IF EXISTS communities CASCADE;
DROP TABLE IF EXISTS locations CASCADE;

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
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

ALTER TABLE videos
  ADD CONSTRAINT videos_community_field_id_fkey
  FOREIGN KEY (community_field_id) REFERENCES community_fields(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS videos_community_field_id_idx ON videos(community_field_id);
