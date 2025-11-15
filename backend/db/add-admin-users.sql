-- Add Admin Users for Testing
-- Password for all test users: Admin@123

-- Admin User (General Admin)
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('admin-001', 'ADMIN-001', 'admin@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'System Admin', '+91-9000000001', 'admin', 'internal', 'IT', 'System Administrator', TRUE, TRUE);

-- CEO User
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('ceo-001', 'CEO-001', 'ceo@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'Rajesh Kumar', '+91-9000000002', 'ceo', 'internal', 'Executive', 'Chief Executive Officer', TRUE, TRUE);

-- CHRO User  
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('chro-001', 'CHRO-001', 'chro@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'Meena Patel', '+91-9000000003', 'chro', 'internal', 'HR', 'Chief Human Resources Officer', TRUE, TRUE);

-- Legal User
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('legal-001', 'LEGAL-001', 'legal@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'Advocate Sharma', '+91-9000000004', 'legal', 'internal', 'Legal', 'Legal Counsel', TRUE, TRUE);

-- Case Manager User
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('case-manager-001', 'CASE-001', 'cases@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'Priya Reddy', '+91-9000000005', 'case_manager', 'internal', 'HR', 'Case Manager', TRUE, TRUE);

-- ICC Member User (already existing as user-001, but let's add another)
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('icc-member-002', 'ICC-002', 'icc@aparna.com', '$2a$10$rOXzRQQZzKQz3K5K5K5K5OeZxGxGxGxGxGxGxGxGxGxGxGxGxGxGxG', 'Lakshmi Reddy', '+91-9000000006', 'icc_member', 'internal', 'HR', 'ICC Member', TRUE, TRUE);

-- Note: The password_hash above is just a placeholder.
-- You need to replace it with actual bcrypt hashes for 'Admin@123'
-- These users can now login through admin portal with:
-- Email: admin@aparna.com, ceo@aparna.com, chro@aparna.com, legal@aparna.com, cases@aparna.com
-- Password: Admin@123
-- 2FA Code: 123456 (for testing)
