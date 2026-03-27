export type PoshRole =
  | 'complainant'
  | 'respondent'
  | 'icc_member'
  | 'external_member'
  | 'admin'
  | 'legal_viewer'
  | 'presiding_officer';

export type AccessLevel = 'full' | 'masked' | 'restricted' | 'none';

export type ConfidentialityEventType =
  | 'case_viewed'
  | 'case_detail_accessed'
  | 'document_viewed'
  | 'document_downloaded'
  | 'identity_accessed'
  | 'report_exported'
  | 'screenshot_attempted'
  | 'unauthorized_access'
  | 'declaration_signed'
  | 'declaration_revoked'
  | 'breach_detected'
  | 'data_masked'
  | 'data_unmasked';

export type BreachSeverity = 'low' | 'medium' | 'high' | 'critical';

export type BreachStatus = 'detected' | 'investigating' | 'confirmed' | 'resolved' | 'false_alarm';

export type DeclarationStatus = 'pending' | 'signed' | 'expired' | 'revoked';

export interface ConfidentialityDeclaration {
  id: string;
  user_id: string;
  case_id: string;
  declaration_text: string;
  signed_at?: Date;
  expires_at: Date;
  ip_address?: string;
  user_agent?: string;
  digital_signature?: string;
  status: DeclarationStatus;
  revoked_at?: Date;
  revoked_by?: string;
  revoke_reason?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ConfidentialityAccessLog {
  id: string;
  user_id: string;
  user_role: PoshRole;
  case_id: string;
  event_type: ConfidentialityEventType;
  resource_type: string;
  resource_id?: string;
  access_level: AccessLevel;
  was_authorized: boolean;
  ip_address?: string;
  user_agent?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

export interface BreachAlert {
  id: string;
  case_id: string;
  triggered_by_user_id: string;
  event_type: ConfidentialityEventType;
  severity: BreachSeverity;
  status: BreachStatus;
  description: string;
  evidence?: Record<string, unknown>;
  investigated_by?: string;
  investigation_notes?: string;
  resolved_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CaseAccessRule {
  role: PoshRole;
  can_view_case: boolean;
  can_view_complainant_identity: boolean;
  can_view_respondent_identity: boolean;
  can_view_witness_identity: boolean;
  can_view_documents: boolean;
  can_download_documents: boolean;
  can_export_reports: boolean;
  can_view_inquiry_details: boolean;
  can_view_findings: boolean;
  can_view_communications: boolean;
  requires_declaration: boolean;
  max_access_duration_hours?: number;
}

export const POSH_ACCESS_RULES: Record<PoshRole, CaseAccessRule> = {
  admin: {
    role: 'admin',
    can_view_case: true,
    can_view_complainant_identity: true,
    can_view_respondent_identity: true,
    can_view_witness_identity: true,
    can_view_documents: true,
    can_download_documents: true,
    can_export_reports: true,
    can_view_inquiry_details: true,
    can_view_findings: true,
    can_view_communications: true,
    requires_declaration: false,
  },
  presiding_officer: {
    role: 'presiding_officer',
    can_view_case: true,
    can_view_complainant_identity: true,
    can_view_respondent_identity: true,
    can_view_witness_identity: true,
    can_view_documents: true,
    can_download_documents: true,
    can_export_reports: true,
    can_view_inquiry_details: true,
    can_view_findings: true,
    can_view_communications: true,
    requires_declaration: true,
    max_access_duration_hours: 720,
  },
  icc_member: {
    role: 'icc_member',
    can_view_case: true,
    can_view_complainant_identity: true,
    can_view_respondent_identity: true,
    can_view_witness_identity: true,
    can_view_documents: true,
    can_download_documents: false,
    can_export_reports: false,
    can_view_inquiry_details: true,
    can_view_findings: true,
    can_view_communications: true,
    requires_declaration: true,
    max_access_duration_hours: 720,
  },
  external_member: {
    role: 'external_member',
    can_view_case: true,
    can_view_complainant_identity: true,
    can_view_respondent_identity: true,
    can_view_witness_identity: false,
    can_view_documents: true,
    can_download_documents: false,
    can_export_reports: false,
    can_view_inquiry_details: true,
    can_view_findings: true,
    can_view_communications: false,
    requires_declaration: true,
    max_access_duration_hours: 480,
  },
  legal_viewer: {
    role: 'legal_viewer',
    can_view_case: true,
    can_view_complainant_identity: false,
    can_view_respondent_identity: false,
    can_view_witness_identity: false,
    can_view_documents: true,
    can_download_documents: false,
    can_export_reports: false,
    can_view_inquiry_details: true,
    can_view_findings: true,
    can_view_communications: false,
    requires_declaration: true,
    max_access_duration_hours: 240,
  },
  complainant: {
    role: 'complainant',
    can_view_case: true,
    can_view_complainant_identity: true,
    can_view_respondent_identity: false,
    can_view_witness_identity: false,
    can_view_documents: false,
    can_download_documents: false,
    can_export_reports: false,
    can_view_inquiry_details: false,
    can_view_findings: false,
    can_view_communications: true,
    requires_declaration: false,
  },
  respondent: {
    role: 'respondent',
    can_view_case: true,
    can_view_complainant_identity: false,
    can_view_respondent_identity: true,
    can_view_witness_identity: false,
    can_view_documents: false,
    can_download_documents: false,
    can_export_reports: false,
    can_view_inquiry_details: false,
    can_view_findings: false,
    can_view_communications: true,
    requires_declaration: false,
  },
};

export const SECTION_16_DECLARATION_TEXT = `CONFIDENTIALITY DECLARATION UNDER SECTION 16 OF THE SEXUAL HARASSMENT OF WOMEN AT WORKPLACE (PREVENTION, PROHIBITION AND REDRESSAL) ACT, 2013

I, the undersigned, having been appointed/designated as a member of the Internal Complaints Committee (ICC) / authorized accessor for POSH case proceedings, hereby solemnly declare and undertake the following:

1. CONFIDENTIALITY OBLIGATION: I understand that under Section 16 of the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013, the identity and addresses of the aggrieved woman, respondent, and witnesses, any information relating to conciliation and inquiry proceedings, recommendations of the Internal Committee, and the action taken by the employer shall NOT be published, communicated, or made known to the public, press, or media in any manner.

2. PENALTY AWARENESS: I am aware that contravention of the provisions of Section 16 shall be punishable with a penalty as prescribed under the Act and the service rules of the organization.

3. DATA HANDLING: I shall not copy, photograph, screenshot, record, or otherwise reproduce any case documents, evidence, testimonies, or proceedings in any form without explicit written authorization from the Presiding Officer.

4. ACCESS LIMITATION: I shall access case information only for the purpose of fulfilling my duties as an ICC member/authorized accessor and shall not share, discuss, or disclose any case details with any person not authorized to receive such information.

5. DIGITAL SECURITY: I shall not forward, email, or electronically transmit any case-related documents or information to any unauthorized person or device. I shall ensure that case documents are viewed only on secure, authorized devices.

6. POST-INQUIRY OBLIGATIONS: My obligation of confidentiality shall survive the completion of the inquiry proceedings and shall remain in effect indefinitely.

7. BREACH REPORTING: I shall immediately report to the Presiding Officer any actual or suspected breach of confidentiality that comes to my knowledge.

I acknowledge that any breach of this declaration may result in disciplinary action, legal proceedings, and penalties as prescribed under the Act.`;
