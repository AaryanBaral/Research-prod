ALTER TABLE videos
ADD COLUMN IF NOT EXISTS is_intro BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS one_global_intro_video
  ON videos ((is_intro))
  WHERE is_intro;
