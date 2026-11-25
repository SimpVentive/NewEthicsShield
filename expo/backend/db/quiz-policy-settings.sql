-- Per-policy quiz rules: pass percentage and number of attempts allowed.
-- Run once on the production database before deploying the backend.
-- Safe to re-run: uses IF NOT EXISTS and INSERT IGNORE.

CREATE TABLE IF NOT EXISTS quiz_policy_settings (
  training_type VARCHAR(64) PRIMARY KEY,
  pass_threshold INT NOT NULL DEFAULT 80,
  max_attempts INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO quiz_policy_settings (training_type, pass_threshold, max_attempts) VALUES
  ('posh', 80, 1),
  ('code-of-conduct', 80, 1),
  ('gifts-hospitality', 80, 1),
  ('whistle-blower', 80, 1);
