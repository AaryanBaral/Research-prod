-- Make subtopic_id nullable for videos to allow hero videos without subtopic associations
ALTER TABLE videos
ALTER COLUMN subtopic_id DROP NOT NULL;
