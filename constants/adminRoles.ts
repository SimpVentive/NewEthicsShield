export type UserRole = 
  | 'complainant'
  | 'respondent'
  | 'investigator'
  | 'committee_member'
  | 'admin'
  | 'auditor';

export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

export const rolePermissions: Record<UserRole, Permission[]> = {
  complainant: [
    { resource: 'complaint', actions: ['create', 'read'] },
    { resource: 'message', actions: ['create', 'read'] },
    { resource: 'document', actions: ['create', 'read'] },
  ],
  respondent: [
    { resource: 'complaint', actions: ['read'] },
    { resource: 'message', actions: ['create', 'read'] },
    { resource: 'document', actions: ['create', 'read'] },
  ],
  investigator: [
    { resource: 'complaint', actions: ['read', 'update'] },
    { resource: 'case', actions: ['create', 'read', 'update'] },
    { resource: 'message', actions: ['create', 'read'] },
    { resource: 'document', actions: ['create', 'read', 'update'] },
    { resource: 'interview', actions: ['create', 'read', 'update'] },
  ],
  committee_member: [
    { resource: 'complaint', actions: ['read'] },
    { resource: 'case', actions: ['read', 'update'] },
    { resource: 'message', actions: ['read'] },
    { resource: 'document', actions: ['read'] },
    { resource: 'decision', actions: ['create', 'read', 'update'] },
  ],
  admin: [
    { resource: '*', actions: ['create', 'read', 'update', 'delete'] },
  ],
  auditor: [
    { resource: 'complaint', actions: ['read'] },
    { resource: 'case', actions: ['read'] },
    { resource: 'audit_log', actions: ['read'] },
    { resource: 'report', actions: ['read'] },
    { resource: 'document', actions: ['read'] },
  ],
};

export interface CaseStatus {
  id: string;
  label: string;
  color: string;
  description: string;
}

export const caseStatuses: CaseStatus[] = [
  { 
    id: 'open', 
    label: 'Open', 
    color: '#3b82f6',
    description: 'Case has been filed and awaiting assignment'
  },
  { 
    id: 'under_investigation', 
    label: 'Under Investigation', 
    color: '#f59e0b',
    description: 'Case is being actively investigated'
  },
  { 
    id: 'pending_action', 
    label: 'Pending Action', 
    color: '#8b5cf6',
    description: 'Investigation complete, awaiting decision'
  },
  { 
    id: 'closed', 
    label: 'Closed', 
    color: '#10b981',
    description: 'Case has been resolved and closed'
  },
  { 
    id: 'not_taken_up', 
    label: 'Not Taken Up', 
    color: '#ef4444',
    description: 'Case does not meet criteria for investigation'
  },
];

export interface SLAConfig {
  acknowledgment: number;
  initialAssignment: number;
  investigation: number;
  committeeReview: number;
  finalDecision: number;
  closure: number;
}

export const defaultSLAConfig: SLAConfig = {
  acknowledgment: 48,
  initialAssignment: 72,
  investigation: 336,
  committeeReview: 120,
  finalDecision: 168,
  closure: 240,
};
