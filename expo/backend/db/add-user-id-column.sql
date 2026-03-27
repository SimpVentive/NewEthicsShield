-- Migration: Add user_id column to complaints and safety_reports tables
-- This allows proper user-specific filtering of complaints and reports
-- Run this on existing databases to add the missing column

-- Add user_id to safety_reports if it doesn't exist
ALTER TABLE safety_reports 
ADD COLUMN IF NOT EXISTS user_id CHAR(36) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Links to users.id for user-specific filtering' AFTER organization_id;

-- Add foreign key constraint for safety_reports.user_id
ALTER TABLE safety_reports 
ADD CONSTRAINT fk_safety_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Add index for safety_reports.user_id
CREATE INDEX IF NOT EXISTS idx_safety_user ON safety_reports(user_id);

-- Add user_id to complaints if it doesn't exist
ALTER TABLE complaints 
ADD COLUMN IF NOT EXISTS user_id CHAR(36) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Links to users.id for user-specific filtering' AFTER filing_mode;

-- Add foreign key constraint for complaints.user_id
ALTER TABLE complaints 
ADD CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Add index for complaints.user_id
CREATE INDEX IF NOT EXISTS idx_complaints_user ON complaints(user_id);

-- Update existing records to link with users based on employee_id (optional)
-- This attempts to match existing complaints with users by employee_id
UPDATE complaints c
JOIN users u ON c.employee_id = u.employee_id
SET c.user_id = u.id
WHERE c.user_id IS NULL AND c.employee_id IS NOT NULL;

UPDATE safety_reports sr
JOIN users u ON sr.employee_id = u.employee_id
SET sr.user_id = u.id
WHERE sr.user_id IS NULL AND sr.employee_id IS NOT NULL;
