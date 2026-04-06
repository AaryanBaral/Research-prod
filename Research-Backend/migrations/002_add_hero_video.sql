ALTER TABLE videos
ADD COLUMN IF NOT EXISTS is_hero BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS one_global_hero_video
  ON videos ((is_hero))
  WHERE is_hero;

