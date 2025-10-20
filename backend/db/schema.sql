-- POSH (Prevention of Sexual Harassment) Compliance Database Schema
-- Compliant with Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Organizations Table
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(500) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    total_employees INTEGER NOT NULL CHECK (total_employees >= 0),
    aggrieved_women_count INTEGER NOT NULL CHECK (aggrieved_women_count >= 0),
    head_office_address TEXT NOT NULL,
    district VARCHAR(200) NOT NULL,
    state VARCHAR(100) NOT NULL,
    district_officer_name VARCHAR(300),
    district_officer_contact VARCHAR(20),
    applicable_law VARCHAR(10) NOT NULL CHECK (applicable_law IN ('ICC', 'LCC')),
    gst_number VARCHAR(15),
    cin_number VARCHAR(21),
    establishment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT check_icc_requirement CHECK (
        (total_employees >= 10 AND applicable_law = 'ICC') OR
        (total_employees < 10 AND applicable_law = 'LCC')
    )
);

CREATE INDEX idx_organizations_name ON organizations(name);
CREATE INDEX idx_organizations_state ON organizations(state);
CREATE INDEX idx_organizations_deleted_at ON organizations(deleted_at) WHERE deleted_at IS NULL;

-- 2. ICC/LCC Committees Table
CREATE TABLE icc_committees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    committee_type VARCHAR(10) NOT NULL CHECK (committee_type IN ('ICC', 'LCC')),
    location_name VARCHAR(300) NOT NULL,
    presiding_officer_id UUID,
    constitution_date DATE NOT NULL,
    term_end_date DATE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'reconstitution_pending')),
    external_member_id UUID,
    external_member_ngo_name VARCHAR(300),
    external_member_experience TEXT,
    display_compliance BOOLEAN DEFAULT FALSE,
    display_locations JSONB DEFAULT '[]'::jsonb,
    last_training_date DATE,
    next_training_due DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_term_dates CHECK (term_end_date > constitution_date),
    CONSTRAINT check_external_member CHECK (
        (external_member_id IS NULL AND external_member_ngo_name IS NULL) OR
        (external_member_id IS NOT NULL AND external_member_ngo_name IS NOT NULL)
    )
);

CREATE INDEX idx_icc_committees_org ON icc_committees(organization_id);
CREATE INDEX idx_icc_committees_status ON icc_committees(status);
CREATE INDEX idx_icc_committees_presiding_officer ON icc_committees(presiding_officer_id);

-- 3. ICC Members Table
CREATE TABLE icc_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    icc_id UUID NOT NULL REFERENCES icc_committees(id) ON DELETE CASCADE,
    member_type VARCHAR(30) NOT NULL CHECK (member_type IN ('presiding_officer', 'employee_member', 'external_member')),
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('female', 'male', 'other')),
    appointment_date DATE NOT NULL,
    term_end_date DATE NOT NULL,
    training_completed BOOLEAN DEFAULT FALSE,
    conflict_declarations JSONB DEFAULT '{}'::jsonb,
    is_senior_level BOOLEAN DEFAULT FALSE,
    experience_years INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_presiding_officer CHECK (
        (member_type = 'presiding_officer' AND gender = 'female' AND is_senior_level = TRUE) OR
        (member_type != 'presiding_officer')
    ),
    CONSTRAINT check_external_member CHECK (
        (member_type = 'external_member' AND experience_years IS NOT NULL AND experience_years >= 0) OR
        (member_type != 'external_member')
    )
);

CREATE INDEX idx_icc_members_icc ON icc_members(icc_id);
CREATE INDEX idx_icc_members_user ON icc_members(user_id);
CREATE INDEX idx_icc_members_type ON icc_members(member_type);

-- Function to validate ICC composition (at least 4 members, 50% women, 1 presiding officer)
CREATE OR REPLACE FUNCTION validate_icc_composition(icc_committee_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    total_members INTEGER;
    female_members INTEGER;
    presiding_officers INTEGER;
BEGIN
    SELECT COUNT(*) INTO total_members FROM icc_members WHERE icc_id = icc_committee_id;
    SELECT COUNT(*) INTO female_members FROM icc_members WHERE icc_id = icc_committee_id AND gender = 'female';
    SELECT COUNT(*) INTO presiding_officers FROM icc_members WHERE icc_id = icc_committee_id AND member_type = 'presiding_officer';
    
    RETURN total_members >= 4 AND female_members >= (total_members / 2) AND presiding_officers = 1;
END;
$$ LANGUAGE plpgsql;

-- 4. Aggrieved Women (Complainants) Table
CREATE TABLE aggrieved_women (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_aggrieved_women_employee ON aggrieved_women(employee_id);
CREATE INDEX idx_aggrieved_women_email ON aggrieved_women(email);

-- 5. Complaints Table
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id VARCHAR(100) UNIQUE NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    aggrieved_woman_id UUID REFERENCES aggrieved_women(id),
    filing_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    filing_mode VARCHAR(20) NOT NULL CHECK (filing_mode IN ('written', 'email', 'verbal', 'online')),
    is_anonymous BOOLEAN DEFAULT FALSE,
    tracking_id VARCHAR(100) UNIQUE,
    incident_date DATE NOT NULL,
    incident_time TIME,
    incident_location TEXT NOT NULL,
    harassment_type VARCHAR(100) NOT NULL CHECK (harassment_type IN (
        'physical_contact',
        'demand_sexual_favours',
        'sexually_coloured_remarks',
        'showing_pornography',
        'other_unwelcome_physical_verbal_nonverbal_conduct'
    )),
    is_repeat_incident BOOLEAN DEFAULT FALSE,
    previous_incident_details TEXT,
    respondent_name VARCHAR(300) NOT NULL,
    respondent_designation VARCHAR(300),
    respondent_department VARCHAR(300),
    respondent_relation VARCHAR(50) CHECK (respondent_relation IN ('supervisor', 'colleague', 'client', 'visitor', 'third_party')),
    witness_details JSONB DEFAULT '[]'::jsonb,
    description TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'submitted' CHECK (status IN (
        'submitted', 'acknowledged', 'conciliation_requested', 'under_inquiry',
        'inquiry_completed', 'action_recommended', 'action_taken', 'closed', 
        'dismissed', 'withdrawn'
    )),
    acknowledgment_date TIMESTAMP WITH TIME ZONE,
    inquiry_start_date DATE,
    inquiry_end_date DATE,
    conciliation_opted BOOLEAN DEFAULT FALSE,
    conciliation_settlement_date DATE,
    is_false_complaint BOOLEAN DEFAULT FALSE,
    severity VARCHAR(20) CHECK (severity IN ('minor', 'moderate', 'major', 'severe')),
    impact_on_aggrieved VARCHAR(50) CHECK (impact_on_aggrieved IN ('work_performance', 'mental_health', 'physical_health', 'multiple')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_anonymous CHECK (
        (is_anonymous = TRUE AND aggrieved_woman_id IS NULL AND tracking_id IS NOT NULL) OR
        (is_anonymous = FALSE AND aggrieved_woman_id IS NOT NULL)
    ),
    CONSTRAINT check_description_length CHECK (LENGTH(description) >= 100),
    CONSTRAINT check_acknowledgment_deadline CHECK (
        acknowledgment_date IS NULL OR 
        acknowledgment_date <= filing_date + INTERVAL '7 days'
    ),
    CONSTRAINT check_inquiry_deadline CHECK (
        inquiry_end_date IS NULL OR 
        inquiry_end_date <= filing_date + INTERVAL '90 days'
    )
);

CREATE INDEX idx_complaints_complaint_id ON complaints(complaint_id);
CREATE INDEX idx_complaints_filing_date ON complaints(filing_date);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_aggrieved ON complaints(aggrieved_woman_id);
CREATE INDEX idx_complaints_respondent ON complaints(respondent_name);
CREATE INDEX idx_complaints_organization ON complaints(organization_id);
CREATE INDEX idx_complaints_tracking ON complaints(tracking_id) WHERE is_anonymous = TRUE;
CREATE INDEX idx_complaints_search ON complaints USING gin(to_tsvector('english', description));

-- 6. Complaint Timeline Table
CREATE TABLE complaint_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    event_type VARCHAR(100) NOT NULL,
    event_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    performed_by_user_id UUID,
    days_elapsed_since_filing INTEGER,
    description TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    is_statutory_deadline BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_timeline_complaint ON complaint_timeline(complaint_id);
CREATE INDEX idx_timeline_event_date ON complaint_timeline(event_date);

-- 7. Conciliation Table
CREATE TABLE conciliation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    requested_by UUID,
    requested_date DATE NOT NULL,
    both_parties_consent BOOLEAN NOT NULL,
    conciliation_start_date DATE,
    settlement_terms TEXT,
    settlement_date DATE,
    is_settled BOOLEAN DEFAULT FALSE,
    settlement_compliance_status VARCHAR(50),
    notes TEXT DEFAULT 'No monetary settlement allowed as per PoSH Act Section 10(2)',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_both_parties_consent CHECK (both_parties_consent = TRUE),
    CONSTRAINT check_no_monetary_settlement CHECK (
        settlement_terms IS NULL OR 
        LOWER(settlement_terms) NOT LIKE '%money%' AND 
        LOWER(settlement_terms) NOT LIKE '%monetary%' AND
        LOWER(settlement_terms) NOT LIKE '%compensation%'
    )
);

CREATE INDEX idx_conciliation_complaint ON conciliation(complaint_id);

-- 8. Inquiries Table
CREATE TABLE inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    inquiry_committee_members JSONB NOT NULL,
    inquiry_start_date DATE NOT NULL,
    scheduled_completion_date DATE NOT NULL,
    extension_requested BOOLEAN DEFAULT FALSE,
    extension_granted BOOLEAN DEFAULT FALSE,
    extension_reason TEXT,
    extension_days INTEGER DEFAULT 0,
    aggrieved_statement_recorded BOOLEAN DEFAULT FALSE,
    respondent_statement_recorded BOOLEAN DEFAULT FALSE,
    witnesses_examined JSONB DEFAULT '[]'::jsonb,
    findings VARCHAR(50) CHECK (findings IN ('substantiated', 'not_substantiated', 'partially_substantiated')),
    inquiry_report_submitted_date DATE,
    inquiry_report_file_id UUID,
    recommendations TEXT,
    recommended_action TEXT,
    
    -- Investigation Report Fields
    investigation_period_from DATE,
    investigation_period_to DATE,
    complaint_classification VARCHAR(100),
    complaint_summary TEXT,
    evidence_items JSONB DEFAULT '[]'::jsonb,
    key_issues_investigated JSONB DEFAULT '[]'::jsonb,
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
    committee_member_notes JSONB DEFAULT '[]'::jsonb,
    case_closure_date DATE,
    date_communication_to_complainant DATE,
    date_communication_to_accused DATE,
    additional_notes TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_completion_date CHECK (scheduled_completion_date = inquiry_start_date + INTERVAL '90 days')
);

CREATE INDEX idx_inquiries_complaint ON inquiries(complaint_id);
CREATE INDEX idx_inquiries_start_date ON inquiries(inquiry_start_date);
CREATE INDEX idx_inquiries_completion_date ON inquiries(scheduled_completion_date);

-- 9. Interim Relief Table (Section 12)
CREATE TABLE interim_relief (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    relief_type VARCHAR(50) NOT NULL CHECK (relief_type IN (
        'transfer_either_party', 'grant_leave', 'restraining_order', 'other'
    )),
    requested_date DATE NOT NULL,
    granted_date DATE,
    implemented_date DATE,
    relief_details TEXT NOT NULL,
    duration INTEGER,
    status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'revoked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_interim_relief_complaint ON interim_relief(complaint_id);
CREATE INDEX idx_interim_relief_status ON interim_relief(status);

-- 10. Actions Taken Table (Section 13)
CREATE TABLE actions_taken (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    action_category VARCHAR(50) NOT NULL CHECK (action_category IN (
        'against_respondent', 'against_employer', 'against_complainant_if_false'
    )),
    action_type VARCHAR(100) NOT NULL CHECK (action_type IN (
        'written_apology', 'warning', 'reprimand', 'withhold_promotion',
        'withhold_increment', 'terminate_service', 'undergoing_counseling',
        'community_service', 'deduction_from_salary'
    )),
    action_recommended_date DATE NOT NULL,
    action_approved_by UUID,
    action_implementation_date DATE,
    implementation_proof_file_id UUID,
    is_implemented BOOLEAN DEFAULT FALSE,
    appeal_filed BOOLEAN DEFAULT FALSE,
    appeal_date DATE,
    appeal_status VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_implementation_deadline CHECK (
        action_implementation_date IS NULL OR
        action_implementation_date <= action_recommended_date + INTERVAL '60 days'
    )
);

CREATE INDEX idx_actions_complaint ON actions_taken(complaint_id);
CREATE INDEX idx_actions_category ON actions_taken(action_category);
CREATE INDEX idx_actions_implementation ON actions_taken(is_implemented);

-- 11. False Complaint Actions Table (Section 14)
CREATE TABLE false_complaint_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    finding_date DATE NOT NULL,
    action_against_complainant TEXT NOT NULL,
    penalty_details TEXT,
    implementation_status VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_false_actions_complaint ON false_complaint_actions(complaint_id);

-- 12. Annual Reports Table (Section 21)
CREATE TABLE annual_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    financial_year VARCHAR(10) NOT NULL,
    report_generation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_complaints_received INTEGER NOT NULL DEFAULT 0,
    complaints_disposed INTEGER NOT NULL DEFAULT 0,
    complaints_pending INTEGER NOT NULL DEFAULT 0,
    cases_beyond_90_days INTEGER NOT NULL DEFAULT 0,
    reasons_for_delay JSONB DEFAULT '[]'::jsonb,
    nature_of_actions_taken JSONB DEFAULT '{}'::jsonb,
    workshops_conducted_count INTEGER DEFAULT 0,
    employees_trained_count INTEGER DEFAULT 0,
    submitted_to_district_officer BOOLEAN DEFAULT FALSE,
    submission_date DATE,
    acknowledgment_file_id UUID,
    nil_report BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_pending_calculation CHECK (
        complaints_pending = total_complaints_received - complaints_disposed
    ),
    UNIQUE (organization_id, financial_year)
);

CREATE INDEX idx_annual_reports_org ON annual_reports(organization_id);
CREATE INDEX idx_annual_reports_fy ON annual_reports(financial_year);

-- 13. Awareness Programs Table (Section 19)
CREATE TABLE awareness_programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    program_date DATE NOT NULL,
    program_type VARCHAR(50) NOT NULL CHECK (program_type IN ('workshop', 'orientation', 'training', 'icc_training')),
    participants_count INTEGER NOT NULL CHECK (participants_count > 0),
    departments_covered TEXT[],
    topics_covered TEXT[],
    trainer_name VARCHAR(300),
    materials_used TEXT,
    attendance_sheet_file_id UUID,
    icc_training BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_awareness_programs_org ON awareness_programs(organization_id);
CREATE INDEX idx_awareness_programs_date ON awareness_programs(program_date);

-- 14. Policy Displays Table (Section 19(g))
CREATE TABLE policy_displays (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    location_name VARCHAR(300) NOT NULL,
    display_type VARCHAR(50) NOT NULL CHECK (display_type IN (
        'physical_board', 'digital_screen', 'intranet', 'email'
    )),
    policy_content TEXT NOT NULL,
    last_updated_date DATE NOT NULL DEFAULT CURRENT_DATE,
    includes_penal_consequences BOOLEAN NOT NULL DEFAULT FALSE,
    includes_icc_composition BOOLEAN NOT NULL DEFAULT FALSE,
    includes_complaint_mechanism BOOLEAN NOT NULL DEFAULT FALSE,
    verification_photo_id UUID,
    verified_by UUID,
    verified_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT check_mandatory_includes CHECK (
        includes_penal_consequences = TRUE AND
        includes_icc_composition = TRUE AND
        includes_complaint_mechanism = TRUE
    )
);

CREATE INDEX idx_policy_displays_org ON policy_displays(organization_id);

-- 15. Evidence Files Table
CREATE TABLE evidence_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    file_name VARCHAR(500) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    upload_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by_user_id UUID,
    encryption_key_id VARCHAR(500),
    storage_path TEXT NOT NULL,
    access_log JSONB DEFAULT '[]'::jsonb,
    chain_of_custody JSONB DEFAULT '[]'::jsonb,
    is_admissible BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evidence_files_complaint ON evidence_files(complaint_id);
CREATE INDEX idx_evidence_files_upload_date ON evidence_files(upload_date);

-- 16. Audit Logs Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    action_type VARCHAR(100) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    record_id UUID,
    old_value JSONB,
    new_value JSONB,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    is_sensitive_data BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_table ON audit_logs(table_name);
CREATE INDEX idx_audit_logs_record ON audit_logs(record_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_action ON audit_logs(action_type);

-- Trigger function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all relevant tables
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_icc_committees_updated_at BEFORE UPDATE ON icc_committees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_icc_members_updated_at BEFORE UPDATE ON icc_members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_aggrieved_women_updated_at BEFORE UPDATE ON aggrieved_women
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at BEFORE UPDATE ON complaints
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conciliation_updated_at BEFORE UPDATE ON conciliation
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inquiries_updated_at BEFORE UPDATE ON inquiries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_interim_relief_updated_at BEFORE UPDATE ON interim_relief
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_actions_taken_updated_at BEFORE UPDATE ON actions_taken
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_false_complaint_actions_updated_at BEFORE UPDATE ON false_complaint_actions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_annual_reports_updated_at BEFORE UPDATE ON annual_reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_policy_displays_updated_at BEFORE UPDATE ON policy_displays
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate complaint ID (POSH/LOCATION/YYYY/NUMBER format)
CREATE OR REPLACE FUNCTION generate_complaint_id(org_id UUID, location VARCHAR)
RETURNS VARCHAR AS $$
DECLARE
    year VARCHAR(4);
    count INTEGER;
    new_id VARCHAR(100);
BEGIN
    year := EXTRACT(YEAR FROM CURRENT_DATE)::VARCHAR;
    SELECT COUNT(*) + 1 INTO count 
    FROM complaints 
    WHERE organization_id = org_id 
    AND EXTRACT(YEAR FROM filing_date) = EXTRACT(YEAR FROM CURRENT_DATE);
    
    new_id := 'POSH/' || UPPER(location) || '/' || year || '/' || LPAD(count::VARCHAR, 4, '0');
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Views for common queries

-- View: Active Complaints with SLA Status
CREATE VIEW v_active_complaints_sla AS
SELECT 
    c.id,
    c.complaint_id,
    c.filing_date,
    c.status,
    c.acknowledgment_date,
    c.inquiry_start_date,
    c.inquiry_end_date,
    EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) AS days_since_filing,
    CASE 
        WHEN c.acknowledgment_date IS NULL AND EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) > 7 THEN 'acknowledgment_overdue'
        WHEN c.inquiry_start_date IS NOT NULL AND c.inquiry_end_date IS NULL 
             AND EXTRACT(DAY FROM CURRENT_DATE - c.filing_date) > 90 THEN 'inquiry_overdue'
        WHEN c.status = 'action_recommended' AND NOT EXISTS (
            SELECT 1 FROM actions_taken WHERE complaint_id = c.id AND is_implemented = TRUE
        ) THEN 'action_pending'
        ELSE 'on_track'
    END AS sla_status,
    c.severity,
    c.respondent_name
FROM complaints c
WHERE c.status NOT IN ('closed', 'withdrawn', 'dismissed');

-- View: ICC Committee Composition Compliance
CREATE VIEW v_icc_compliance AS
SELECT 
    ic.id,
    ic.organization_id,
    ic.committee_type,
    ic.location_name,
    ic.status,
    COUNT(im.id) AS total_members,
    COUNT(CASE WHEN im.gender = 'female' THEN 1 END) AS female_members,
    COUNT(CASE WHEN im.member_type = 'presiding_officer' THEN 1 END) AS presiding_officers,
    COUNT(CASE WHEN im.member_type = 'external_member' THEN 1 END) AS external_members,
    CASE 
        WHEN COUNT(im.id) < 4 THEN FALSE
        WHEN COUNT(CASE WHEN im.gender = 'female' THEN 1 END) < (COUNT(im.id) / 2) THEN FALSE
        WHEN COUNT(CASE WHEN im.member_type = 'presiding_officer' THEN 1 END) != 1 THEN FALSE
        ELSE TRUE
    END AS is_compliant,
    ic.term_end_date,
    CASE 
        WHEN ic.term_end_date < CURRENT_DATE THEN TRUE
        ELSE FALSE
    END AS term_expired
FROM icc_committees ic
LEFT JOIN icc_members im ON ic.id = im.icc_id
GROUP BY ic.id;

-- View: Annual Report Summary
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

-- Seed data for testing
COMMENT ON TABLE complaints IS 'Main complaints table compliant with Sexual Harassment of Women at Workplace Act, 2013';
COMMENT ON CONSTRAINT check_acknowledgment_deadline ON complaints IS 'Ensures acknowledgment within 7 working days as per Section 9';
COMMENT ON CONSTRAINT check_inquiry_deadline ON complaints IS 'Ensures inquiry completion within 90 days as per Section 11(3)';
COMMENT ON TABLE conciliation IS 'Conciliation process as per Section 10 - No monetary settlement allowed';
COMMENT ON TABLE actions_taken IS 'Actions taken as per Section 13 - Must be implemented within 60 days';
