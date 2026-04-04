DROP TABLE IF EXISTS two_factor_codes;
DROP TABLE IF EXISTS otp_verifications;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS evidence_files;
DROP TABLE IF EXISTS policy_displays;
DROP TABLE IF EXISTS awareness_programs;
DROP TABLE IF EXISTS annual_reports;
DROP TABLE IF EXISTS false_complaint_actions;
DROP TABLE IF EXISTS actions_taken;
DROP TABLE IF EXISTS interim_relief;
DROP TABLE IF EXISTS inquiries;
DROP TABLE IF EXISTS safety_report_timeline;
DROP TABLE IF EXISTS safety_reports;
DROP TABLE IF EXISTS conciliation;
DROP TABLE IF EXISTS complaint_timeline;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS aggrieved_women;
DROP TABLE IF EXISTS icc_members;
DROP TABLE IF EXISTS icc_committees;
DROP TABLE IF EXISTS organizations;
DROP TABLE IF EXISTS users;

DROP VIEW IF EXISTS v_active_complaints_sla;
DROP VIEW IF EXISTS v_icc_compliance;
DROP VIEW IF EXISTS v_annual_report_summary;


CREATE TABLE users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    employee_id VARCHAR(100) UNIQUE,
    email VARCHAR(300) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(300) NOT NULL,
    phone VARCHAR(20),
    role ENUM('employee', 'vendor', 'contractor', 'supplier', 'customer', 'ex-employee', 'icc_member', 'presiding_officer', 'admin', 'ceo', 'chro', 'legal', 'case_manager') NOT NULL DEFAULT 'employee',
    user_type ENUM('internal', 'external', 'former') DEFAULT 'internal',
    company_name VARCHAR(300),
    vendor_company VARCHAR(300),
    contract_end_date DATE,
    last_working_date DATE,
    department VARCHAR(300),
    designation VARCHAR(300),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    failed_login_attempts INT DEFAULT 0,
    account_locked_until TIMESTAMP NULL,
    two_factor_secret VARCHAR(255),
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_employee_id (employee_id),
    INDEX idx_users_role (role),
    INDEX idx_users_user_type (user_type),
    INDEX idx_users_is_active (is_active),
    INDEX idx_users_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE organizations (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(500) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    total_employees INT NOT NULL CHECK (total_employees >= 0),
    aggrieved_women_count INT NOT NULL CHECK (aggrieved_women_count >= 0),
    head_office_address TEXT NOT NULL,
    district VARCHAR(200) NOT NULL,
    state VARCHAR(100) NOT NULL,
    district_officer_name VARCHAR(300),
    district_officer_contact VARCHAR(20),
    applicable_law ENUM('ICC', 'LCC') NOT NULL,
    gst_number VARCHAR(15),
    cin_number VARCHAR(21),
    establishment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    INDEX idx_organizations_name (name(255)),
    INDEX idx_organizations_state (state),
    INDEX idx_organizations_deleted_at (deleted_at),
    FULLTEXT INDEX idx_organizations_search (name, district, state)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE icc_committees (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    organization_id CHAR(36) NOT NULL,
    committee_type ENUM('ICC', 'LCC') NOT NULL,
    location_name VARCHAR(300) NOT NULL,
    presiding_officer_id CHAR(36),
    constitution_date DATE NOT NULL,
    term_end_date DATE NOT NULL,
    status ENUM('active', 'expired', 'reconstitution_pending') NOT NULL DEFAULT 'active',
    external_member_id CHAR(36),
    external_member_ngo_name VARCHAR(300),
    external_member_experience TEXT,
    display_compliance BOOLEAN DEFAULT FALSE,
    display_locations JSON,
    last_training_date DATE,
    next_training_due DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_icc_organization FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT check_term_dates CHECK (term_end_date > constitution_date),
    INDEX idx_icc_committees_org (organization_id),
    INDEX idx_icc_committees_status (status),
    INDEX idx_icc_committees_presiding_officer (presiding_officer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE icc_members (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    icc_id CHAR(36) NOT NULL,
    member_type ENUM('presiding_officer', 'employee_member', 'external_member') NOT NULL,
    gender ENUM('female', 'male', 'other') NOT NULL,
    appointment_date DATE NOT NULL,
    term_end_date DATE NOT NULL,
    training_completed BOOLEAN DEFAULT FALSE,
    conflict_declarations JSON,
    is_senior_level BOOLEAN DEFAULT FALSE,
    experience_years INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_icc_members_committee FOREIGN KEY (icc_id) REFERENCES icc_committees(id) ON DELETE CASCADE,
    INDEX idx_icc_members_icc (icc_id),
    INDEX idx_icc_members_user (user_id),
    INDEX idx_icc_members_type (member_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE aggrieved_women (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    employee_id VARCHAR(100),
    name VARCHAR(300) NOT NULL,
    email VARCHAR(300),
    phone VARCHAR(20),
    department VARCHAR(300),
    designation VARCHAR(300),
    date_of_joining DATE,
    reporting_manager VARCHAR(300),
    is_contract_employee BOOLEAN DEFAULT FALSE,
    vendor_name VARCHAR(300),
    emergency_contact_name VARCHAR(300),
    emergency_contact_phone VARCHAR(20),
    preferred_language VARCHAR(50) DEFAULT 'English',
    requires_support_person BOOLEAN DEFAULT FALSE,
    encrypted_personal_details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_aggrieved_women_employee (employee_id),
    INDEX idx_aggrieved_women_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE complaints (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id VARCHAR(100) UNIQUE NOT NULL,
    organization_id CHAR(36) NOT NULL,
    aggrieved_woman_id CHAR(36),
    filing_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    filing_mode ENUM('written', 'email', 'verbal', 'online') NOT NULL,
    user_id CHAR(36) COLLATE utf8mb4_unicode_ci NULL COMMENT 'Links to users.id for user-specific filtering',
    employee_id VARCHAR(100),
    reporter_name VARCHAR(300),
    is_anonymous BOOLEAN DEFAULT FALSE,
    tracking_id VARCHAR(100) UNIQUE,
    incident_date DATE NOT NULL,
    incident_time TIME,
    incident_location TEXT NOT NULL,
    categories JSON NOT NULL COMMENT 'Array of {id, name} objects',
    harassment_type ENUM(
        'physical_contact',
        'demand_sexual_favours',
        'sexually_coloured_remarks',
        'showing_pornography',
        'other_unwelcome_physical_verbal_nonverbal_conduct'
    ) NOT NULL,
    is_repeat_incident BOOLEAN DEFAULT FALSE,
    previous_incident_details TEXT,
    respondent_name VARCHAR(300) NOT NULL,
    respondent_designation VARCHAR(300),
    respondent_department VARCHAR(300),
    respondent_relation ENUM('supervisor', 'colleague', 'client', 'visitor', 'third_party'),
    witness_details JSON,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    status ENUM(
        'submitted', 'acknowledged', 'conciliation_requested', 'under_inquiry',
        'inquiry_completed', 'action_recommended', 'action_taken', 'closed', 
        'dismissed', 'withdrawn'
    ) NOT NULL DEFAULT 'submitted',
    people_involved JSON COMMENT 'Array of people with name, department, designation, location',
    evidence_files JSON COMMENT 'Array of file metadata with name, size, url, type',
    acknowledgment_date TIMESTAMP NULL,
    inquiry_start_date DATE,
    inquiry_end_date DATE,
    conciliation_opted BOOLEAN DEFAULT FALSE,
    conciliation_settlement_date DATE,
    is_false_complaint BOOLEAN DEFAULT FALSE,
    severity ENUM('minor', 'moderate', 'major', 'severe'),
    impact_on_aggrieved ENUM('work_performance', 'mental_health', 'physical_health', 'multiple'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaints_organization FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_complaints_aggrieved FOREIGN KEY (aggrieved_woman_id) REFERENCES aggrieved_women(id),
    CONSTRAINT fk_complaints_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_complaints_complaint_id (complaint_id),
    INDEX idx_complaints_filing_date (filing_date),
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_aggrieved (aggrieved_woman_id),
    INDEX idx_complaints_respondent (respondent_name),
    INDEX idx_complaints_organization (organization_id),
    INDEX idx_complaints_user (user_id),
    INDEX idx_complaints_tracking (tracking_id),
    INDEX idx_complaints_severity (severity),
    INDEX idx_complaints_composite (organization_id, status, filing_date),
    FULLTEXT INDEX idx_complaints_search (description, incident_location, respondent_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE complaint_timeline (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    event_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    performed_by_user_id CHAR(36),
    days_elapsed_since_filing INT,
    description TEXT,
    attachments JSON,
    is_statutory_deadline BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_timeline_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_timeline_complaint (complaint_id),
    INDEX idx_timeline_event_date (event_date),
    INDEX idx_timeline_event_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE conciliation (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    requested_by CHAR(36),
    requested_date DATE NOT NULL,
    both_parties_consent BOOLEAN NOT NULL,
    conciliation_start_date DATE,
    settlement_terms TEXT,
    settlement_date DATE,
    is_settled BOOLEAN DEFAULT FALSE,
    settlement_compliance_status VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_conciliation_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_conciliation_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE inquiries (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    inquiry_committee_members JSON NOT NULL,
    inquiry_start_date DATE NOT NULL,
    scheduled_completion_date DATE NOT NULL,
    extension_requested BOOLEAN DEFAULT FALSE,
    extension_granted BOOLEAN DEFAULT FALSE,
    extension_reason TEXT,
    extension_days INT DEFAULT 0,
    aggrieved_statement_recorded BOOLEAN DEFAULT FALSE,
    respondent_statement_recorded BOOLEAN DEFAULT FALSE,
    witnesses_examined JSON,
    findings ENUM('substantiated', 'not_substantiated', 'partially_substantiated'),
    inquiry_report_submitted_date DATE,
    inquiry_report_file_id CHAR(36),
    recommendations TEXT,
    recommended_action TEXT,
    investigation_period_from DATE,
    investigation_period_to DATE,
    complaint_classification VARCHAR(100),
    complaint_summary TEXT,
    evidence_items JSON,
    key_issues_investigated JSON,
    factual_evidence_collected TEXT,
    witnesses_testimony TEXT,
    documents_reviewed TEXT,
    evidence_collected_by TEXT,
    evidence_uploaded_by TEXT,
    evidence_upload_date DATE,
    factual_findings_undisputed TEXT,
    factual_findings_disputed TEXT,
    conclusion_of_investigation TEXT,
    remedial_measures TEXT,
    future_compliance TEXT,
    monitoring_plan TEXT,
    committee_member_notes JSON,
    case_closure_date DATE,
    date_communication_to_complainant DATE,
    date_communication_to_accused DATE,
    additional_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inquiries_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_inquiries_complaint (complaint_id),
    INDEX idx_inquiries_start_date (inquiry_start_date),
    INDEX idx_inquiries_completion_date (scheduled_completion_date),
    INDEX idx_inquiries_findings (findings)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE interim_relief (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    relief_type ENUM('transfer_either_party', 'grant_leave', 'restraining_order', 'other') NOT NULL,
    requested_date DATE NOT NULL,
    granted_date DATE,
    implemented_date DATE,
    relief_details TEXT NOT NULL,
    duration INT,
    status ENUM('active', 'completed', 'revoked') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_interim_relief_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_interim_relief_complaint (complaint_id),
    INDEX idx_interim_relief_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE actions_taken (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    action_category ENUM('against_respondent', 'against_employer', 'against_complainant_if_false') NOT NULL,
    action_type ENUM(
        'written_apology', 'warning', 'reprimand', 'withhold_promotion',
        'withhold_increment', 'terminate_service', 'undergoing_counseling',
        'community_service', 'deduction_from_salary'
    ) NOT NULL,
    action_recommended_date DATE NOT NULL,
    action_approved_by CHAR(36),
    action_implementation_date DATE,
    implementation_proof_file_id CHAR(36),
    is_implemented BOOLEAN DEFAULT FALSE,
    appeal_filed BOOLEAN DEFAULT FALSE,
    appeal_date DATE,
    appeal_status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_actions_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_actions_complaint (complaint_id),
    INDEX idx_actions_category (action_category),
    INDEX idx_actions_implementation (is_implemented)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE false_complaint_actions (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    finding_date DATE NOT NULL,
    action_against_complainant TEXT NOT NULL,
    penalty_details TEXT,
    implementation_status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_false_actions_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_false_actions_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE annual_reports (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    organization_id CHAR(36) NOT NULL,
    financial_year VARCHAR(10) NOT NULL,
    report_generation_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    total_complaints_received INT NOT NULL DEFAULT 0,
    complaints_disposed INT NOT NULL DEFAULT 0,
    complaints_pending INT NOT NULL DEFAULT 0,
    cases_beyond_90_days INT NOT NULL DEFAULT 0,
    reasons_for_delay JSON,
    nature_of_actions_taken JSON,
    workshops_conducted_count INT DEFAULT 0,
    employees_trained_count INT DEFAULT 0,
    submitted_to_district_officer BOOLEAN DEFAULT FALSE,
    submission_date DATE,
    acknowledgment_file_id CHAR(36),
    nil_report BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_annual_reports_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    UNIQUE KEY unique_org_fy (organization_id, financial_year),
    INDEX idx_annual_reports_org (organization_id),
    INDEX idx_annual_reports_fy (financial_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE awareness_programs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    organization_id CHAR(36) NOT NULL,
    program_date DATE NOT NULL,
    program_type ENUM('workshop', 'orientation', 'training', 'icc_training') NOT NULL,
    participants_count INT NOT NULL CHECK (participants_count > 0),
    departments_covered JSON,
    topics_covered JSON,
    trainer_name VARCHAR(300),
    materials_used TEXT,
    attendance_sheet_file_id CHAR(36),
    icc_training BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_awareness_programs_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    INDEX idx_awareness_programs_org (organization_id),
    INDEX idx_awareness_programs_date (program_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE policy_displays (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    organization_id CHAR(36) NOT NULL,
    location_name VARCHAR(300) NOT NULL,
    display_type ENUM('physical_board', 'digital_screen', 'intranet', 'email') NOT NULL,
    policy_content TEXT NOT NULL,
    last_updated_date DATE NOT NULL DEFAULT (CURRENT_DATE),
    includes_penal_consequences BOOLEAN NOT NULL DEFAULT FALSE,
    includes_icc_composition BOOLEAN NOT NULL DEFAULT FALSE,
    includes_complaint_mechanism BOOLEAN NOT NULL DEFAULT FALSE,
    verification_photo_id CHAR(36),
    verified_by CHAR(36),
    verified_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_policy_displays_org FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    INDEX idx_policy_displays_org (organization_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE evidence_files (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    file_name VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    upload_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by_user_id CHAR(36),
    encryption_key_id VARCHAR(500),
    storage_path TEXT NOT NULL,
    access_log JSON,
    chain_of_custody JSON,
    is_admissible BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_evidence_files_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    INDEX idx_evidence_files_complaint (complaint_id),
    INDEX idx_evidence_files_upload_date (upload_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE audit_logs (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36),
    action_type VARCHAR(100) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    record_id CHAR(36),
    old_value JSON,
    new_value JSON,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    is_sensitive_data BOOLEAN DEFAULT FALSE,
    INDEX idx_audit_logs_user (user_id),
    INDEX idx_audit_logs_table (table_name),
    INDEX idx_audit_logs_record (record_id),
    INDEX idx_audit_logs_timestamp (timestamp),
    INDEX idx_audit_logs_action (action_type),
    INDEX idx_audit_logs_composite (user_id, table_name, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE VIEW v_active_complaints_sla AS
SELECT 
    c.id,
    c.complaint_id,
    c.filing_date,
    c.status,
    c.acknowledgment_date,
    c.inquiry_start_date,
    c.inquiry_end_date,
    TIMESTAMPDIFF(DAY, c.filing_date, NOW()) AS days_since_filing,
    CASE 
        WHEN c.acknowledgment_date IS NULL AND TIMESTAMPDIFF(DAY, c.filing_date, NOW()) > 7 THEN 'acknowledgment_overdue'
        WHEN c.inquiry_start_date IS NOT NULL AND c.inquiry_end_date IS NULL 
             AND TIMESTAMPDIFF(DAY, c.filing_date, NOW()) > 90 THEN 'inquiry_overdue'
        WHEN c.status = 'action_recommended' AND NOT EXISTS (
            SELECT 1 FROM actions_taken WHERE complaint_id = c.id AND is_implemented = TRUE
        ) THEN 'action_pending'
        ELSE 'on_track'
    END AS sla_status,
    c.severity,
    c.respondent_name
FROM complaints c
WHERE c.status NOT IN ('closed', 'withdrawn', 'dismissed');


CREATE VIEW v_icc_compliance AS
SELECT 
    ic.id,
    ic.organization_id,
    ic.committee_type,
    ic.location_name,
    ic.status,
    COUNT(im.id) AS total_members,
    SUM(CASE WHEN im.gender = 'female' THEN 1 ELSE 0 END) AS female_members,
    SUM(CASE WHEN im.member_type = 'presiding_officer' THEN 1 ELSE 0 END) AS presiding_officers,
    SUM(CASE WHEN im.member_type = 'external_member' THEN 1 ELSE 0 END) AS external_members,
    CASE 
        WHEN COUNT(im.id) < 4 THEN FALSE
        WHEN SUM(CASE WHEN im.gender = 'female' THEN 1 ELSE 0 END) < (COUNT(im.id) / 2) THEN FALSE
        WHEN SUM(CASE WHEN im.member_type = 'presiding_officer' THEN 1 ELSE 0 END) != 1 THEN FALSE
        ELSE TRUE
    END AS is_compliant,
    ic.term_end_date,
    CASE 
        WHEN ic.term_end_date < CURDATE() THEN TRUE
        ELSE FALSE
    END AS term_expired
FROM icc_committees ic
LEFT JOIN icc_members im ON ic.id = im.icc_id
GROUP BY ic.id;


CREATE VIEW v_annual_report_summary AS
SELECT 
    ar.organization_id,
    o.name AS organization_name,
    ar.financial_year,
    ar.total_complaints_received,
    ar.complaints_disposed,
    ar.complaints_pending,
    ar.cases_beyond_90_days,
    CASE 
        WHEN ar.cases_beyond_90_days > 0 THEN 'non_compliant'
        ELSE 'compliant'
    END AS compliance_status,
    ar.workshops_conducted_count,
    ar.employees_trained_count,
    ar.submitted_to_district_officer,
    ar.submission_date
FROM annual_reports ar
JOIN organizations o ON ar.organization_id = o.id;


CREATE TABLE messages (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    sender_id CHAR(36) NOT NULL,
    recipient_id CHAR(36) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    message_type ENUM('internal', 'external') NOT NULL,
    status ENUM('sent', 'delivered', 'read', 'failed') NOT NULL DEFAULT 'sent',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_messages_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_messages_recipient FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_messages_complaint (complaint_id),
    INDEX idx_messages_sender (sender_id),
    INDEX idx_messages_recipient (recipient_id),
    INDEX idx_messages_type (message_type),
    INDEX idx_messages_sent_at (sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE documents (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    complaint_id CHAR(36) NOT NULL,
    file_name VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    file_path VARCHAR(1000) NOT NULL,
    uploaded_by CHAR(36) NOT NULL,
    category VARCHAR(100) NOT NULL,
    is_admissible BOOLEAN DEFAULT TRUE,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_documents_complaint FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    CONSTRAINT fk_documents_uploader FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_documents_complaint (complaint_id),
    INDEX idx_documents_type (file_type),
    INDEX idx_documents_category (category),
    INDEX idx_documents_upload_date (upload_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE otp_verifications (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    session_id VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    country_code VARCHAR(10) NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    user_role VARCHAR(50) NOT NULL,
    attempts INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP NULL,
    INDEX idx_otp_session (session_id),
    INDEX idx_otp_phone (phone_number),
    INDEX idx_otp_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE two_factor_codes (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) COLLATE utf8mb4_unicode_ci NOT NULL,
    code VARCHAR(10) NOT NULL,
    delivery_method ENUM('email', 'sms', 'app') DEFAULT 'app',
    is_used BOOLEAN DEFAULT FALSE,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    used_at DATETIME NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,

    CONSTRAINT fk_2fa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_expires (user_id, expires_at),
    INDEX idx_code (code)
);

CREATE TABLE auth_tokens (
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


CREATE TABLE IF NOT EXISTS safety_reports (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    report_id VARCHAR(100) UNIQUE NOT NULL,
    tracking_id VARCHAR(100) UNIQUE,
    organization_id CHAR(36) NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
    
    -- Reporter Information
    user_id CHAR(36) COLLATE utf8mb4_unicode_ci NULL COMMENT 'Links to users.id for user-specific filtering',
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

ALTER TABLE complaints COMMENT = 'Main complaints table compliant with Sexual Harassment of Women at Workplace Act, 2013';
ALTER TABLE conciliation COMMENT = 'Conciliation process as per Section 10 - No monetary settlement allowed';
ALTER TABLE actions_taken COMMENT = 'Actions taken as per Section 13 - Must be implemented within 60 days';
