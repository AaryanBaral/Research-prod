CREATE TABLE IF NOT EXISTS research_fellow_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fellow_id UUID NOT NULL REFERENCES research_fellows(id) ON DELETE CASCADE,
  video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (fellow_id, video_id)
);

CREATE INDEX IF NOT EXISTS research_fellow_media_fellow_id_idx ON research_fellow_media(fellow_id);
CREATE INDEX IF NOT EXISTS research_fellow_media_video_id_idx ON research_fellow_media(video_id);

INSERT INTO research_fellow_media (fellow_id, video_id)
SELECT id, video_id
FROM research_fellows
WHERE video_id IS NOT NULL
ON CONFLICT (fellow_id, video_id) DO NOTHING;
