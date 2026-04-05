-- Fix for Employee Login Authentication Issues
-- This script adds the missing auth_tokens table and test employee users

-- 1. Create the missing auth_tokens table
CREATE TABLE IF NOT EXISTS auth_tokens (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) COLLATE utf8mb4_unicode_ci NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_auth_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_auth_token (token),
    INDEX idx_auth_user (user_id),
    INDEX idx_auth_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Update admin users with proper bcrypt hashes (password: Admin@123)
-- Hash generated with bcrypt, 12 salt rounds
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'admin@aparna.com';
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'ceo@aparna.com';
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'chro@aparna.com';
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'legal@aparna.com';
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'cases@aparna.com';
UPDATE users SET password_hash = '$2b$12$kpUpDABw88pgFj/XisL1AenUKomLuNYWsa3TrGgOJB9iYfl6rhKoK' WHERE email = 'icc@aparna.com';

-- 3. Add test employee users (password: Employee@123)
-- Hash: $2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES
('emp-001', 'EMP-2021-001', 'john.doe@aparna.com', '$2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6', 'John Doe', '+91-9876543210', 'employee', 'internal', 'IT', 'Software Engineer', TRUE, FALSE),
('emp-002', 'EMP-2021-002', 'jane.smith@aparna.com', '$2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6', 'Jane Smith', '+91-9876543211', 'employee', 'internal', 'HR', 'HR Specialist', TRUE, FALSE),
('emp-003', 'EMP-2021-003', 'mike.johnson@aparna.com', '$2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6', 'Mike Johnson', '+91-9876543212', 'employee', 'internal', 'Finance', 'Accountant', TRUE, FALSE),
('emp-004', 'EMP-2021-004', 'sarah.wilson@aparna.com', '$2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6', 'Sarah Wilson', '+91-9876543213', 'employee', 'internal', 'Marketing', 'Marketing Manager', TRUE, FALSE),
('emp-005', 'EMP-2021-005', 'david.brown@aparna.com', '$2b$12$LHPfP.74gH7Oxr8lhhYh2udl/29CrworgAUV5ZfA//EnbhkQXfbr6', 'David Brown', '+91-9876543214', 'employee', 'internal', 'Operations', 'Operations Manager', TRUE, FALSE)
ON DUPLICATE KEY UPDATE
    password_hash = VALUES(password_hash),
    name = VALUES(name),
    phone = VALUES(phone),
    department = VALUES(department),
    designation = VALUES(designation);

-- 4. Reset any locked accounts for testing
UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL WHERE failed_login_attempts > 0;