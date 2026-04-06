-- Add video_id to research_fellows table to associate videos with fellow members
ALTER TABLE research_fellows
ADD COLUMN IF NOT EXISTS video_id UUID REFERENCES videos(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS research_fellows_video_id_idx ON research_fellows(video_id);
