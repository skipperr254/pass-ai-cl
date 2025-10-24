-- Add exam planning fields to subjects table
-- Run this SQL in your Supabase SQL Editor

ALTER TABLE subjects 
ADD COLUMN exam_date DATE,
ADD COLUMN target_grade TEXT;

-- Optional: Add comment
COMMENT ON COLUMN subjects.exam_date IS 'Target exam date for pass probability calculation';
COMMENT ON COLUMN subjects.target_grade IS 'Target grade/score the student is aiming for';
