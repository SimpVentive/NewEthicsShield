import { Platform } from 'react-native';

export type PoshRole =
  | 'complainant'
  | 'respondent'
  | 'icc_member'
  | 'external_member'
  | 'admin'
  | 'legal_viewer'
  | 'presiding_officer';

export type AccessLevel = 'full' | 'masked' | 'restricted' | 'none';

export interface CaseAccessRules {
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
}

export function maskName(name: string | undefined | null): string {
  if (!name || name === 'Anonymous') return 'Anonymous';
  const parts = name.split(' ');
  return parts
    .map((part) => {
      if (part.length <= 1) return '*';
      return part[0] + '*'.repeat(part.length - 1);
    })
    .join(' ');
}

export function maskEmail(email: string | undefined | null): string {
  if (!email) return '***@***.***';
  const [local, domain] = email.split('@');
  if (!domain) return '***@***.***';
  const maskedLocal =
    local.length > 2
      ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
      : '***';
  const domainParts = domain.split('.');
  const maskedDomain = domainParts
    .map((p) =>
      p.length > 2 ? p[0] + '*'.repeat(p.length - 2) + p[p.length - 1] : '***'
    )
    .join('.');
  return `${maskedLocal}@${maskedDomain}`;
}

export function maskPhone(phone: string | undefined | null): string {
  if (!phone) return '***-***-****';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '****';
  return '*'.repeat(digits.length - 4) + digits.slice(-4);
}

export function maskField(value: string | undefined | null): string {
  if (!value) return '[Redacted]';
  return '[Redacted]';
}

export interface MaskablePersonData {
  name?: string;
  email?: string;
  phone?: string;
  department?: string;
  designation?: string;
  employeeId?: string;
  employee_id?: string;
}

export function maskPersonData(
  data: MaskablePersonData | null | undefined,
  shouldMask: boolean
): MaskablePersonData & { _isMasked: boolean } {
  if (!data) {
    return {
      name: 'Unknown',
      _isMasked: false,
    };
  }

  if (!shouldMask) {
    return { ...data, _isMasked: false };
  }

  return {
    name: maskName(data.name),
    email: maskEmail(data.email),
    phone: maskPhone(data.phone),
    department: maskField(data.department),
    designation: maskField(data.designation),
    employeeId: maskField(data.employeeId),
    employee_id: maskField(data.employee_id),
    _isMasked: true,
  };
}

export function getAccessRestrictions(rules: CaseAccessRules | null): {
  showComplainantIdentity: boolean;
  showRespondentIdentity: boolean;
  showWitnessIdentity: boolean;
  showDocuments: boolean;
  allowDownload: boolean;
  allowExport: boolean;
  showInquiryDetails: boolean;
  showFindings: boolean;
  showCommunications: boolean;
} {
  if (!rules) {
    return {
      showComplainantIdentity: false,
      showRespondentIdentity: false,
      showWitnessIdentity: false,
      showDocuments: false,
      allowDownload: false,
      allowExport: false,
      showInquiryDetails: false,
      showFindings: false,
      showCommunications: false,
    };
  }

  return {
    showComplainantIdentity: rules.can_view_complainant_identity,
    showRespondentIdentity: rules.can_view_respondent_identity,
    showWitnessIdentity: rules.can_view_witness_identity,
    showDocuments: rules.can_view_documents,
    allowDownload: rules.can_download_documents,
    allowExport: rules.can_export_reports,
    showInquiryDetails: rules.can_view_inquiry_details,
    showFindings: rules.can_view_findings,
    showCommunications: rules.can_view_communications,
  };
}

export function getConfidentialityBadgeColor(accessLevel: AccessLevel): {
  bg: string;
  text: string;
  label: string;
} {
  switch (accessLevel) {
    case 'full':
      return { bg: '#d1fae5', text: '#059669', label: 'Full Access' };
    case 'masked':
      return { bg: '#fef3c7', text: '#b45309', label: 'Masked View' };
    case 'restricted':
      return { bg: '#fee2e2', text: '#dc2626', label: 'Restricted' };
    case 'none':
      return { bg: '#f3f4f6', text: '#6b7280', label: 'No Access' };
  }
}

export function getRoleBadgeColor(role: PoshRole): {
  bg: string;
  text: string;
} {
  switch (role) {
    case 'admin':
      return { bg: '#dbeafe', text: '#1e40af' };
    case 'presiding_officer':
      return { bg: '#fce7f3', text: '#9d174d' };
    case 'icc_member':
      return { bg: '#e0e7ff', text: '#4338ca' };
    case 'external_member':
      return { bg: '#d1fae5', text: '#065f46' };
    case 'legal_viewer':
      return { bg: '#fef3c7', text: '#92400e' };
    case 'complainant':
      return { bg: '#ede9fe', text: '#5b21b6' };
    case 'respondent':
      return { bg: '#fee2e2', text: '#991b1b' };
    default:
      return { bg: '#f3f4f6', text: '#6b7280' };
  }
}

export function formatRoleName(role: PoshRole): string {
  const roleNames: Record<PoshRole, string> = {
    admin: 'Admin',
    presiding_officer: 'Presiding Officer',
    icc_member: 'ICC Member',
    external_member: 'External Member',
    legal_viewer: 'Legal Viewer',
    complainant: 'Complainant',
    respondent: 'Respondent',
  };
  return roleNames[role] || role.replace(/_/g, ' ');
}
