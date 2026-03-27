-- Migration V2: Support dynamic policy types (beyond posh/safety)
-- Run this migration to allow custom policy types in the learning module

-- Alter training_policies to use VARCHAR instead of ENUM
ALTER TABLE training_policies MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter training_videos to use VARCHAR
ALTER TABLE training_videos MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter quiz_questions to use VARCHAR
ALTER TABLE quiz_questions MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter quiz_attempts to use VARCHAR
ALTER TABLE quiz_attempts MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter training_certificates to use VARCHAR
ALTER TABLE training_certificates MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter user_training_progress to use VARCHAR
ALTER TABLE user_training_progress MODIFY COLUMN training_type VARCHAR(100) NOT NULL;

-- Alter user_video_progress to use VARCHAR
ALTER TABLE user_video_progress MODIFY COLUMN training_type VARCHAR(100) NOT NULL;
