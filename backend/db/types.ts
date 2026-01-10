export type ApplicableLaw = 'ICC' | 'LCC';

export type CommitteeType = 'ICC' | 'LCC';

export type CommitteeStatus = 'active' | 'expired' | 'reconstitution_pending';

export type MemberType = 'presiding_officer' | 'employee_member' | 'external_member';

export type Gender = 'female' | 'male' | 'other';

export type FilingMode = 'written' | 'email' | 'verbal' | 'online';

export type HarassmentType =
  | 'physical_contact'
  | 'demand_sexual_favours'
  | 'sexually_coloured_remarks'
  | 'showing_pornography'
  | 'other_unwelcome_physical_verbal_nonverbal_conduct';

export type RespondentRelation = 'supervisor' | 'colleague' | 'client' | 'visitor' | 'third_party';

export type ComplaintStatus =
  | 'submitted'
  | 'acknowledged'
  | 'conciliation_requested'
  | 'under_inquiry'
  | 'inquiry_completed'
  | 'action_recommended'
  | 'action_taken'
  | 'closed'
  | 'dismissed'
  | 'withdrawn';

export type Severity = 'minor' | 'moderate' | 'major' | 'severe';

export type ImpactType = 'work_performance' | 'mental_health' | 'physical_health' | 'multiple';

export type ReliefType = 'transfer_either_party' | 'grant_leave' | 'restraining_order' | 'other';

export type ReliefStatus = 'active' | 'completed' | 'revoked';

export type ActionCategory = 'against_respondent' | 'against_employer' | 'against_complainant_if_false';

export type ActionType =
  | 'written_apology'
  | 'warning'
  | 'reprimand'
  | 'withhold_promotion'
  | 'withhold_increment'
  | 'terminate_service'
  | 'undergoing_counseling'
  | 'community_service'
  | 'deduction_from_salary';

export type Findings = 'substantiated' | 'not_substantiated' | 'partially_substantiated';

export type ProgramType = 'workshop' | 'orientation' | 'training' | 'icc_training';

export type DisplayType = 'physical_board' | 'digital_screen' | 'intranet' | 'email';

export interface Organization {
  id: string;
  name: string;
  registration_number?: string;
  total_employees: number;
  aggrieved_women_count: number;
  head_office_address: string;
  district: string;
  state: string;
  district_officer_name?: string;
  district_officer_contact?: string;
  applicable_law: ApplicableLaw;
  gst_number?: string;
  cin_number?: string;
  establishment_date?: Date;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export interface ICCCommittee {
  id: string;
  organization_id: string;
  committee_type: CommitteeType;
  location_name: string;
  presiding_officer_id?: string;
  constitution_date: Date;
  term_end_date: Date;
  status: CommitteeStatus;
  external_member_id?: string;
  external_member_ngo_name?: string;
  external_member_experience?: string;
  display_compliance: boolean;
  display_locations: string[];
  last_training_date?: Date;
  next_training_due?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ICCMember {
  id: string;
  user_id: string;
  icc_id: string;
  member_type: MemberType;
  gender: Gender;
  appointment_date: Date;
  term_end_date: Date;
  training_completed: boolean;
  conflict_declarations: Record<string, unknown>;
  is_senior_level: boolean;
  experience_years?: number;
  created_at: Date;
  updated_at: Date;
}

export interface AggrievedWoman {
  id: string;
  employee_id?: string;
  name: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
  date_of_joining?: Date;
  reporting_manager?: string;
  is_contract_employee: boolean;
  vendor_name?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  preferred_language: string;
  requires_support_person: boolean;
  encrypted_personal_details?: string;
  created_at: Date;
  updated_at: Date;
}

export interface WitnessDetail {
  name: string;
  designation?: string;
  department?: string;
  contact?: string;
  statement_recorded?: boolean;
}

export interface Complaint {
  id: string;
  complaint_id: string;
  organization_id: string;
  aggrieved_woman_id?: string;
  filing_date: Date;
  filing_mode: FilingMode;
  is_anonymous: boolean;
  tracking_id?: string;
  incident_date: Date;
  incident_time?: string;
  incident_location: string;
  harassment_type: HarassmentType;
  is_repeat_incident: boolean;
  previous_incident_details?: string;
  respondent_name: string;
  respondent_designation?: string;
  respondent_department?: string;
  respondent_relation?: RespondentRelation;
  witness_details: WitnessDetail[];
  description: string;
  status: ComplaintStatus;
  acknowledgment_date?: Date;
  inquiry_start_date?: Date;
  inquiry_end_date?: Date;
  conciliation_opted: boolean;
  conciliation_settlement_date?: Date;
  is_false_complaint: boolean;
  severity?: Severity;
  impact_on_aggrieved?: ImpactType;
  created_at: Date;
  updated_at: Date;
}

export interface ComplaintTimeline {
  id: string;
  complaint_id: string;
  event_type: string;
  event_date: Date;
  performed_by_user_id?: string;
  days_elapsed_since_filing?: number;
  description?: string;
  attachments: unknown[];
  is_statutory_deadline: boolean;
  created_at: Date;
}

export interface Conciliation {
  id: string;
  complaint_id: string;
  requested_by?: string;
  requested_date: Date;
  both_parties_consent: boolean;
  conciliation_start_date?: Date;
  settlement_terms?: string;
  settlement_date?: Date;
  is_settled: boolean;
  settlement_compliance_status?: string;
  notes: string;
  created_at: Date;
  updated_at: Date;
}

export interface EvidenceItem {
  type: string;
  description: string;
  file_id?: string;
  collected_by: string;
  collected_date: string;
}

export interface CommitteeMemberNote {
  member_id: string;
  member_name: string;
  notes: string;
  date: string;
}

export interface Inquiry {
  id: string;
  complaint_id: string;
  inquiry_committee_members: string[];
  inquiry_start_date: Date;
  scheduled_completion_date: Date;
  extension_requested: boolean;
  extension_granted: boolean;
  extension_reason?: string;
  extension_days: number;
  aggrieved_statement_recorded: boolean;
  respondent_statement_recorded: boolean;
  witnesses_examined: WitnessDetail[];
  findings?: Findings;
  inquiry_report_submitted_date?: Date;
  inquiry_report_file_id?: string;
  recommendations?: string;
  recommended_action?: string;
  investigation_period_from?: Date;
  investigation_period_to?: Date;
  complaint_classification?: string;
  complaint_summary?: string;
  evidence_items?: EvidenceItem[];
  key_issues_investigated?: string[];
  factual_evidence_collected?: string;
  witnesses_testimony?: string;
  documents_reviewed?: string;
  evidence_collected_by?: string;
  evidence_uploaded_by?: string;
  evidence_upload_date?: Date;
  factual_findings_undisputed?: string;
  factual_findings_disputed?: string;
  conclusion_of_investigation?: string;
  remedial_measures?: string;
  future_compliance?: string;
  monitoring_plan?: string;
  committee_member_notes?: CommitteeMemberNote[];
  case_closure_date?: Date;
  date_communication_to_complainant?: Date;
  date_communication_to_accused?: Date;
  additional_notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface InterimRelief {
  id: string;
  complaint_id: string;
  relief_type: ReliefType;
  requested_date: Date;
  granted_date?: Date;
  implemented_date?: Date;
  relief_details: string;
  duration?: number;
  status: ReliefStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ActionTaken {
  id: string;
  complaint_id: string;
  action_category: ActionCategory;
  action_type: ActionType;
  action_recommended_date: Date;
  action_approved_by?: string;
  action_implementation_date?: Date;
  implementation_proof_file_id?: string;
  is_implemented: boolean;
  appeal_filed: boolean;
  appeal_date?: Date;
  appeal_status?: string;
  created_at: Date;
  updated_at: Date;
}

export interface FalseComplaintAction {
  id: string;
  complaint_id: string;
  finding_date: Date;
  action_against_complainant: string;
  penalty_details?: string;
  implementation_status?: string;
  created_at: Date;
  updated_at: Date;
}

export interface AnnualReport {
  id: string;
  organization_id: string;
  financial_year: string;
  report_generation_date: Date;
  total_complaints_received: number;
  complaints_disposed: number;
  complaints_pending: number;
  cases_beyond_90_days: number;
  reasons_for_delay: Record<string, unknown>[];
  nature_of_actions_taken: Record<string, unknown>;
  workshops_conducted_count: number;
  employees_trained_count: number;
  submitted_to_district_officer: boolean;
  submission_date?: Date;
  acknowledgment_file_id?: string;
  nil_report: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface AwarenessProgram {
  id: string;
  organization_id: string;
  program_date: Date;
  program_type: ProgramType;
  participants_count: number;
  departments_covered?: string[];
  topics_covered?: string[];
  trainer_name?: string;
  materials_used?: string;
  attendance_sheet_file_id?: string;
  icc_training: boolean;
  created_at: Date;
}

export interface PolicyDisplay {
  id: string;
  organization_id: string;
  location_name: string;
  display_type: DisplayType;
  policy_content: string;
  last_updated_date: Date;
  includes_penal_consequences: boolean;
  includes_icc_composition: boolean;
  includes_complaint_mechanism: boolean;
  verification_photo_id?: string;
  verified_by?: string;
  verified_date?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface EvidenceFile {
  id: string;
  complaint_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  upload_date: Date;
  uploaded_by_user_id?: string;
  encryption_key_id?: string;
  storage_path: string;
  access_log: {
    user_id: string;
    timestamp: Date;
    action: string;
  }[];
  chain_of_custody: {
    handler_id: string;
    timestamp: Date;
    action: string;
  }[];
  is_admissible: boolean;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action_type: string;
  table_name: string;
  record_id?: string;
  old_value?: Record<string, unknown>;
  new_value?: Record<string, unknown>;
  timestamp: Date;
  ip_address?: string;
  user_agent?: string;
  is_sensitive_data: boolean;
}

export interface ActiveComplaintSLA {
  id: string;
  complaint_id: string;
  filing_date: Date;
  status: ComplaintStatus;
  acknowledgment_date?: Date;
  inquiry_start_date?: Date;
  inquiry_end_date?: Date;
  days_since_filing: number;
  sla_status: 'acknowledgment_overdue' | 'inquiry_overdue' | 'action_pending' | 'on_track';
  severity?: Severity;
  respondent_name: string;
}

export interface ICCCompliance {
  id: string;
  organization_id: string;
  committee_type: CommitteeType;
  location_name: string;
  status: CommitteeStatus;
  total_members: number;
  female_members: number;
  presiding_officers: number;
  external_members: number;
  is_compliant: boolean;
  term_end_date: Date;
  term_expired: boolean;
}

export type TrainerGender = 'female' | 'male' | 'other';

export type TrainerAvailabilityStatus = 'available' | 'busy' | 'on_leave' | 'inactive';

export type TrainerStatus = 'active' | 'inactive' | 'suspended' | 'pending_verification';

export type TrainerAssignmentRole = 'external_member' | 'trainer' | 'consultant' | 'advisor';

export type TrainerAssignmentStatus = 'active' | 'completed' | 'terminated';

export interface POSHTrainer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  alternate_phone?: string;
  gender: TrainerGender;
  date_of_birth?: Date;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country: string;
  organization_name?: string;
  designation?: string;
  qualification?: string;
  certifications?: string[];
  experience_years: number;
  total_trainings_conducted: number;
  total_cases_handled: number;
  specializations?: string[];
  industries_served?: string[];
  languages_known?: string[];
  is_available: boolean;
  availability_status: TrainerAvailabilityStatus;
  preferred_regions?: string[];
  average_rating: number;
  total_reviews: number;
  background_verified: boolean;
  verification_date?: Date;
  verified_by?: string;
  profile_photo_url?: string;
  bio?: string;
  linkedin_url?: string;
  status: TrainerStatus;
  created_at: Date;
  updated_at: Date;
  created_by?: string;
}

export interface TrainerCommitteeAssignment {
  id: string;
  trainer_id: string;
  icc_id: string;
  organization_id: string;
  role: TrainerAssignmentRole;
  assignment_date: Date;
  end_date?: Date;
  status: TrainerAssignmentStatus;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface TrainerReview {
  id: string;
  trainer_id: string;
  organization_id: string;
  reviewer_id?: string;
  rating: number;
  review_text?: string;
  created_at: Date;
}

export interface TrainerSearchFilters {
  gender?: TrainerGender;
  state?: string;
  city?: string;
  minExperience?: number;
  maxExperience?: number;
  minRating?: number;
  isAvailable?: boolean;
  specializations?: string[];
  languages?: string[];
  status?: TrainerStatus;
  search?: string;
}
