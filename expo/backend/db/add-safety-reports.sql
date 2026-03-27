-- Safety Reports Schema
-- This table stores safety incident reports submitted by employees

CREATE TABLE IF NOT EXISTS safety_reports (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    report_id VARCHAR(100) UNIQUE NOT NULL,
    tracking_id VARCHAR(100) UNIQUE,
    organization_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
    
    -- Reporter Information
    user_id CHAR(36) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Links to users.id for user-specific filtering',
    employee_id VARCHAR(100),
    reporter_name VARCHAR(300),
    is_anonymous BOOLEAN DEFAULT FALSE,
    
    -- Incident Details
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    incident_date DATE NOT NULL,
    incident_time TIME,
    
    -- Safety Categories (can be multiple)
    categories JSON NOT NULL COMMENT 'Array of {id, name} objects',
    
    -- Severity and Classification
    severity ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'low',
    
    -- People Involved (optional)
    person_involved VARCHAR(300),
    people_involved JSON COMMENT 'Array of people with name, department, designation, location',
    
    -- Evidence Files
    evidence_files JSON COMMENT 'Array of file metadata with name, size, url, type',
    
    -- Status and Workflow
    status ENUM('pending', 'acknowledged', 'under_investigation', 'resolved', 'closed') NOT NULL DEFAULT 'pending',
    assigned_investigator_id CHAR(36),
    investigation_deadline DATE,
    
    -- Investigation Details
    root_cause_analysis TEXT,
    corrective_actions TEXT,
    contributing_factors JSON COMMENT 'Array of factors',
    investigation_notes TEXT,
    
    -- Timestamps
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    acknowledged_at TIMESTAMP NULL,
    investigation_started_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    closed_at TIMESTAMP NULL,
    
    -- Audit
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Keys
    CONSTRAINT fk_safety_organization FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_safety_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    -- Indexes for performance
    INDEX idx_safety_report_id (report_id),
    INDEX idx_safety_tracking_id (tracking_id),
    INDEX idx_safety_status (status),
    INDEX idx_safety_severity (severity),
    INDEX idx_safety_incident_date (incident_date),
    INDEX idx_safety_submitted_at (submitted_at),
    INDEX idx_safety_organization (organization_id),
    INDEX idx_safety_user (user_id),
    INDEX idx_safety_assigned (assigned_investigator_id),
    INDEX idx_safety_composite (organization_id, status, incident_date),
    FULLTEXT INDEX idx_safety_search (title, description, location)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Timeline for safety reports
CREATE TABLE IF NOT EXISTS safety_report_timeline (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    safety_report_id CHAR(36) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    performed_by_user_id CHAR(36),
    description TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_safety_timeline_report FOREIGN KEY (safety_report_id) REFERENCES safety_reports(id) ON DELETE CASCADE,
    INDEX idx_safety_timeline_report (safety_report_id),
    INDEX idx_safety_timeline_date (event_date),
    INDEX idx_safety_timeline_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add some default data if organizations table is empty
INSERT IGNORE INTO organizations (id, name, registration_number, total_employees, aggrieved_women_count, head_office_address, district, state, applicable_law)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Default Organization',
    'ORG-DEFAULT-001',
    100,
    50,
    'Default Address',
    'Default District',
    'Default State',
    'ICC'
);
