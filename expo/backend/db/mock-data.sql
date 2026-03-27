-- Mock Data for POSH Compliance System
-- For development and testing purposes

-- Sample Organization
INSERT INTO organizations (id, name, registration_number, total_employees, aggrieved_women_count, 
    head_office_address, district, state, district_officer_name, district_officer_contact,
    applicable_law, gst_number, cin_number, establishment_date)
VALUES 
(
    '11111111-1111-1111-1111-111111111111'::uuid,
    'Aparna Enterprises Ltd.',
    'REG/2020/12345',
    250,
    85,
    '123, HITEC City, Madhapur, Hyderabad - 500081',
    'Hyderabad',
    'Telangana',
    'Ms. Lakshmi Reddy',
    '+91-40-12345678',
    'ICC',
    '36AABCU9603R1ZM',
    'U72900TG2020PLC123456',
    '2020-01-15'
);

-- Sample ICC Committee
INSERT INTO icc_committees (id, organization_id, committee_type, location_name, 
    constitution_date, term_end_date, status, external_member_ngo_name, 
    external_member_experience, display_compliance, display_locations)
VALUES (
    '22222222-2222-2222-2222-222222222222'::uuid,
    '11111111-1111-1111-1111-111111111111'::uuid,
    'ICC',
    'Hyderabad Head Office',
    '2023-01-15',
    '2026-01-14',
    'active',
    'Women Empowerment Foundation',
    'Working with women''s issues for 10+ years, legal background, counseling experience',
    TRUE,
    '["Reception", "Cafeteria", "HR Department", "All Floors"]'::jsonb
);

-- Sample ICC Members (ensuring 50% women, 1 presiding officer)
INSERT INTO icc_members (user_id, icc_id, member_type, gender, appointment_date, term_end_date, 
    training_completed, is_senior_level, experience_years)
VALUES
-- Presiding Officer (must be senior woman)
('user-001'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'presiding_officer', 'female', 
    '2023-01-15', '2026-01-14', TRUE, TRUE, NULL),
-- Employee Members (2 members, at least 1 woman for 50% ratio)
('user-002'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'employee_member', 'female', 
    '2023-01-15', '2026-01-14', TRUE, FALSE, NULL),
('user-003'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'employee_member', 'male', 
    '2023-01-15', '2026-01-14', TRUE, FALSE, NULL),
-- External Member (from NGO)
('user-004'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, 'external_member', 'female', 
    '2023-01-15', '2026-01-14', TRUE, FALSE, 12);

-- Update presiding officer ID in committee
UPDATE icc_committees 
SET presiding_officer_id = 'user-001'::uuid,
    external_member_id = 'user-004'::uuid
WHERE id = '22222222-2222-2222-2222-222222222222'::uuid;

-- Sample Aggrieved Women
INSERT INTO aggrieved_women (id, employee_id, name, email, phone, department, designation, 
    date_of_joining, reporting_manager, is_contract_employee, preferred_language, requires_support_person)
VALUES 
('aw-001'::uuid, 'EMP-2021-456', 'Priya Sharma', 'priya.s@aparna.com', '+91-9876543210', 
    'Engineering', 'Senior Software Engineer', '2021-03-15', 'Rajesh Kumar', FALSE, 'English', FALSE),
('aw-002'::uuid, 'EMP-2022-789', 'Anjali Verma', 'anjali.v@aparna.com', '+91-9876543211', 
    'Human Resources', 'HR Executive', '2022-06-01', 'Meena Patel', FALSE, 'Hindi', TRUE);

-- Sample Complaints
INSERT INTO complaints (id, complaint_id, organization_id, aggrieved_woman_id, filing_date, filing_mode,
    is_anonymous, incident_date, incident_time, incident_location, harassment_type, is_repeat_incident,
    respondent_name, respondent_designation, respondent_department, respondent_relation,
    description, status, acknowledgment_date, severity)
VALUES
-- Case 1: Active inquiry
('c-001'::uuid, 'POSH/HYD/2024/0001', '11111111-1111-1111-1111-111111111111'::uuid, 
    'aw-001'::uuid, '2024-01-10 10:30:00+05:30', 'email', FALSE,
    '2024-01-05', '15:30:00', 'Office Conference Room 3A',
    'sexually_coloured_remarks', FALSE,
    'Vikram Singh', 'Project Manager', 'Engineering', 'supervisor',
    'During a project review meeting on January 5th, 2024, Mr. Vikram Singh made inappropriate comments about my appearance and clothing. He specifically mentioned my outfit was "distracting" and made suggestive remarks about my physical appearance in front of the team. This made me extremely uncomfortable and affected my ability to present my work. This behavior has created a hostile work environment.',
    'under_inquiry', '2024-01-12 14:00:00+05:30', 'major'),

-- Case 2: Recently filed
('c-002'::uuid, 'POSH/HYD/2024/0002', '11111111-1111-1111-1111-111111111111'::uuid,
    'aw-002'::uuid, '2024-02-15 11:00:00+05:30', 'written', FALSE,
    '2024-02-10', '18:00:00', 'Parking Lot',
    'physical_contact', FALSE,
    'Arjun Mehta', 'Senior Manager', 'Sales', 'colleague',
    'On February 10th, while I was leaving office around 6 PM, Mr. Arjun Mehta approached me in the parking lot and made unwanted physical contact by attempting to hold my hand and standing uncomfortably close. When I tried to move away, he blocked my path and insisted we should "hang out" after work. I felt threatened and unsafe. This behavior is completely unacceptable and has caused me significant distress.',
    'acknowledged', '2024-02-19 10:00:00+05:30', 'severe'),

-- Case 3: Anonymous complaint
('c-003'::uuid, 'POSH/HYD/2024/0003', '11111111-1111-1111-1111-111111111111'::uuid,
    NULL, '2024-03-01 09:00:00+05:30', 'online', TRUE,
    '2024-02-28', NULL, 'Various locations in office',
    'showing_pornography', TRUE,
    'Karthik Reddy', 'Team Lead', 'Marketing', 'colleague',
    'I am filing this complaint anonymously due to fear of retaliation. Mr. Karthik Reddy has repeatedly shown pornographic content on his mobile phone to female colleagues during lunch breaks and informal gatherings. This has happened multiple times over the past two months. Several women in the marketing team are aware of this behavior but are afraid to come forward. This creates a hostile work environment for all women employees.',
    'submitted', NULL, 'major');

-- Update tracking ID for anonymous complaint
UPDATE complaints 
SET tracking_id = 'ANON-HYD-2024-' || LPAD((EXTRACT(EPOCH FROM CURRENT_TIMESTAMP)::BIGINT % 1000000)::TEXT, 6, '0')
WHERE id = 'c-003'::uuid;

-- Complaint Timeline entries
INSERT INTO complaint_timeline (complaint_id, event_type, event_date, performed_by_user_id, 
    days_elapsed_since_filing, description, is_statutory_deadline)
VALUES
('c-001'::uuid, 'complaint_filed', '2024-01-10 10:30:00+05:30', 'aw-001'::uuid, 0, 
    'Complaint filed via email', FALSE),
('c-001'::uuid, 'complaint_acknowledged', '2024-01-12 14:00:00+05:30', 'user-001'::uuid, 2,
    'Complaint acknowledged by ICC Presiding Officer', TRUE),
('c-001'::uuid, 'inquiry_committee_formed', '2024-01-15 10:00:00+05:30', 'user-001'::uuid, 5,
    'Inquiry committee constituted with 3 members', FALSE),
('c-001'::uuid, 'inquiry_started', '2024-01-20 10:00:00+05:30', 'user-001'::uuid, 10,
    'First hearing conducted with aggrieved woman', FALSE),
('c-002'::uuid, 'complaint_filed', '2024-02-15 11:00:00+05:30', 'aw-002'::uuid, 0,
    'Written complaint submitted to ICC', FALSE),
('c-002'::uuid, 'complaint_acknowledged', '2024-02-19 10:00:00+05:30', 'user-001'::uuid, 4,
    'Complaint acknowledged, inquiry to begin soon', TRUE);

-- Sample Inquiry
INSERT INTO inquiries (id, complaint_id, inquiry_committee_members, inquiry_start_date, 
    scheduled_completion_date, aggrieved_statement_recorded, respondent_statement_recorded)
VALUES
('inq-001'::uuid, 'c-001'::uuid, 
    '["user-001", "user-002", "user-004"]'::jsonb,
    '2024-01-20', '2024-04-19',
    TRUE, TRUE);

-- Sample Interim Relief
INSERT INTO interim_relief (complaint_id, relief_type, requested_date, granted_date, 
    implemented_date, relief_details, status)
VALUES
('c-001'::uuid, 'transfer_either_party', '2024-01-22', '2024-01-25', '2024-01-30',
    'Complainant transferred to different project team to avoid daily interaction with respondent',
    'completed');

-- Sample Awareness Programs
INSERT INTO awareness_programs (organization_id, program_date, program_type, participants_count,
    departments_covered, topics_covered, trainer_name, icc_training)
VALUES
('11111111-1111-1111-1111-111111111111'::uuid, '2023-03-15', 'workshop', 120,
    ARRAY['Engineering', 'HR', 'Finance', 'Marketing'],
    ARRAY['Understanding Sexual Harassment', 'POSH Act Overview', 'Complaint Mechanism', 'Workplace Ethics'],
    'Dr. Sunita Rao', FALSE),
('11111111-1111-1111-1111-111111111111'::uuid, '2023-02-10', 'icc_training', 4,
    ARRAY['ICC Members'],
    ARRAY['ICC Roles and Responsibilities', 'Inquiry Procedures', 'Evidence Handling', 'Report Writing'],
    'Adv. Kavitha Menon', TRUE);

-- Sample Policy Display
INSERT INTO policy_displays (organization_id, location_name, display_type, policy_content,
    includes_penal_consequences, includes_icc_composition, includes_complaint_mechanism)
VALUES
('11111111-1111-1111-1111-111111111111'::uuid, 'Main Reception Area', 'physical_board',
    'POSH Policy - Zero tolerance for sexual harassment. ICC constituted as per law. Complaints can be filed to ICC at icc@aparna.com or in person. Penal consequences include termination.',
    TRUE, TRUE, TRUE),
('11111111-1111-1111-1111-111111111111'::uuid, 'Employee Intranet', 'intranet',
    'Complete POSH policy with ICC member details, complaint filing process, and legal provisions available on intranet portal.',
    TRUE, TRUE, TRUE);

-- Sample Annual Report (for previous year)
INSERT INTO annual_reports (organization_id, financial_year, total_complaints_received,
    complaints_disposed, complaints_pending, cases_beyond_90_days, workshops_conducted_count,
    employees_trained_count, submitted_to_district_officer, submission_date, nil_report)
VALUES
('11111111-1111-1111-1111-111111111111'::uuid, '2022-23', 5, 4, 1, 0, 3, 220, TRUE, '2023-05-15', FALSE),
('11111111-1111-1111-1111-111111111111'::uuid, '2023-24', 8, 6, 2, 1, 4, 245, TRUE, '2024-05-10', FALSE);

-- Sample Audit Logs
INSERT INTO audit_logs (user_id, action_type, table_name, record_id, new_value, 
    timestamp, is_sensitive_data)
VALUES
('user-001'::uuid, 'complaint_viewed', 'complaints', 'c-001'::uuid,
    '{"complaint_id": "POSH/HYD/2024/0001"}'::jsonb,
    '2024-01-12 14:00:00+05:30', TRUE),
('user-001'::uuid, 'complaint_status_updated', 'complaints', 'c-001'::uuid,
    '{"old_status": "submitted", "new_status": "acknowledged"}'::jsonb,
    '2024-01-12 14:05:00+05:30', TRUE);
