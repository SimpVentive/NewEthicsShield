-- Migration V3: store English, Hindi, and Telugu learning content separately.
-- Existing rows are treated as English.

ALTER TABLE training_policies
    ADD COLUMN language VARCHAR(2) NOT NULL DEFAULT 'en' AFTER content,
    ADD INDEX idx_policies_language (language);

ALTER TABLE quiz_questions
    ADD COLUMN language VARCHAR(2) NOT NULL DEFAULT 'en' AFTER training_type,
    ADD INDEX idx_questions_language (language);
