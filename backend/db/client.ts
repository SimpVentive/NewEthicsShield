import type { 
  Organization, 
  ICCCommittee, 
  ICCMember, 
  Complaint, 
  AggrievedWoman,
  Inquiry,
  ActionTaken,
  AnnualReport,
  AuditLog,
  ComplaintTimeline,
  ActiveComplaintSLA,
  InterimRelief,
  EvidenceFile
} from './types';

const MOCK_DB = {
  organizations: new Map<string, Organization>(),
  icc_committees: new Map<string, ICCCommittee>(),
  icc_members: new Map<string, ICCMember>(),
  aggrieved_women: new Map<string, AggrievedWoman>(),
  complaints: new Map<string, Complaint>(),
  complaint_timeline: new Map<string, ComplaintTimeline[]>(),
  inquiries: new Map<string, Inquiry>(),
  actions_taken: new Map<string, ActionTaken[]>(),
  annual_reports: new Map<string, AnnualReport>(),
  audit_logs: [] as AuditLog[],
  interim_relief: new Map<string, InterimRelief>(),
  evidence_files: new Map<string, EvidenceFile[]>(),
};

const mockOrg: Organization = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Aparna Enterprises Ltd.',
  registration_number: 'REG/2020/12345',
  total_employees: 250,
  aggrieved_women_count: 85,
  head_office_address: '123, HITEC City, Madhapur, Hyderabad - 500081',
  district: 'Hyderabad',
  state: 'Telangana',
  district_officer_name: 'Ms. Lakshmi Reddy',
  district_officer_contact: '+91-40-12345678',
  applicable_law: 'ICC',
  gst_number: '36AABCU9603R1ZM',
  cin_number: 'U72900TG2020PLC123456',
  establishment_date: new Date('2020-01-15'),
  created_at: new Date(),
  updated_at: new Date(),
};

MOCK_DB.organizations.set(mockOrg.id, mockOrg);

const mockNewComplaints: Complaint[] = [
  {
    id: 'new-c-001',
    complaint_id: 'POSH/HYD/2024/0010',
    organization_id: '11111111-1111-1111-1111-111111111111',
    aggrieved_woman_id: undefined,
    filing_date: new Date(Date.now() - 2 * 60 * 60 * 1000),
    filing_mode: 'online' as const,
    is_anonymous: true,
    incident_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    incident_time: undefined,
    incident_location: 'Conference Room B',
    harassment_type: 'sexually_coloured_remarks' as const,
    is_repeat_incident: false,
    respondent_name: 'Rajesh Kumar',
    respondent_designation: 'Senior Manager',
    respondent_department: 'Sales',
    respondent_relation: 'supervisor' as const,
    description: 'Made inappropriate comments during team meeting about physical appearance.',
    witness_details: [],
    conciliation_opted: false,
    is_false_complaint: false,
    status: 'submitted' as const,
    acknowledgment_date: undefined,
    inquiry_start_date: undefined,
    inquiry_end_date: undefined,
    severity: 'major' as const,
    tracking_id: 'ANON-HYD-2024-001234',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 'new-c-002',
    complaint_id: 'POSH/HYD/2024/0011',
    organization_id: '11111111-1111-1111-1111-111111111111',
    aggrieved_woman_id: 'aw-001',
    filing_date: new Date(Date.now() - 30 * 60 * 60 * 1000),
    filing_mode: 'email' as const,
    is_anonymous: false,
    incident_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    incident_time: '17:30:00',
    incident_location: 'Parking Area',
    harassment_type: 'physical_contact' as const,
    is_repeat_incident: false,
    respondent_name: 'Amit Sharma',
    respondent_designation: 'Team Lead',
    respondent_department: 'Engineering',
    respondent_relation: 'colleague' as const,
    description: 'Unwanted physical contact and inappropriate touching during after-office hours.',
    witness_details: [],
    conciliation_opted: false,
    is_false_complaint: false,
    status: 'submitted' as const,
    acknowledgment_date: undefined,
    inquiry_start_date: undefined,
    inquiry_end_date: undefined,
    severity: 'severe' as const,
    tracking_id: undefined,
    created_at: new Date(Date.now() - 30 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 30 * 60 * 60 * 1000),
  },
  {
    id: 'new-c-003',
    complaint_id: 'POSH/HYD/2024/0012',
    organization_id: '11111111-1111-1111-1111-111111111111',
    aggrieved_woman_id: 'aw-002',
    filing_date: new Date(Date.now() - 5 * 60 * 60 * 1000),
    filing_mode: 'written' as const,
    is_anonymous: false,
    incident_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    incident_time: '14:00:00',
    incident_location: 'Office Cafeteria',
    harassment_type: 'demand_sexual_favours' as const,
    is_repeat_incident: true,
    respondent_name: 'Vikram Malhotra',
    respondent_designation: 'Director',
    respondent_department: 'Operations',
    respondent_relation: 'supervisor' as const,
    description: 'Repeated demands for personal favors in exchange for promotion consideration. This has been ongoing for 2 months.',
    witness_details: [],
    conciliation_opted: false,
    is_false_complaint: false,
    status: 'submitted' as const,
    acknowledgment_date: undefined,
    inquiry_start_date: undefined,
    inquiry_end_date: undefined,
    severity: 'severe' as const,
    tracking_id: undefined,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000),
    updated_at: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
];

mockNewComplaints.forEach(complaint => {
  MOCK_DB.complaints.set(complaint.id, complaint);
});

export class DatabaseClient {
  async createOrganization(data: Omit<Organization, 'id' | 'created_at' | 'updated_at'>): Promise<Organization> {
    const org: Organization = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date(),
    };
    MOCK_DB.organizations.set(org.id, org);
    return org;
  }

  async getOrganization(id: string): Promise<Organization | null> {
    return MOCK_DB.organizations.get(id) || null;
  }

  async createComplaint(data: Omit<Complaint, 'id' | 'created_at' | 'updated_at'>): Promise<Complaint> {
    const complaint: Complaint = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date(),
    };
    MOCK_DB.complaints.set(complaint.id, complaint);

    await this.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'complaint_filed',
      event_date: new Date(),
      description: `Complaint filed via ${data.filing_mode}`,
      is_statutory_deadline: false,
      attachments: [],
    });

    return complaint;
  }

  async getComplaint(id: string): Promise<Complaint | null> {
    return MOCK_DB.complaints.get(id) || null;
  }

  async getComplaintByComplaintId(complaintId: string): Promise<Complaint | null> {
    for (const complaint of MOCK_DB.complaints.values()) {
      if (complaint.complaint_id === complaintId) {
        return complaint;
      }
    }
    return null;
  }

  async listComplaints(filters: {
    organization_id?: string;
    status?: string;
    severity?: string;
    from_date?: Date;
    to_date?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{ complaints: Complaint[]; total: number }> {
    let complaints = Array.from(MOCK_DB.complaints.values());

    if (filters.organization_id) {
      complaints = complaints.filter(c => c.organization_id === filters.organization_id);
    }
    if (filters.status) {
      complaints = complaints.filter(c => c.status === filters.status);
    }
    if (filters.severity) {
      complaints = complaints.filter(c => c.severity === filters.severity);
    }
    if (filters.from_date) {
      complaints = complaints.filter(c => c.filing_date >= filters.from_date!);
    }
    if (filters.to_date) {
      complaints = complaints.filter(c => c.filing_date <= filters.to_date!);
    }

    complaints.sort((a, b) => b.filing_date.getTime() - a.filing_date.getTime());

    const total = complaints.length;
    const offset = filters.offset || 0;
    const limit = filters.limit || 50;
    const paginated = complaints.slice(offset, offset + limit);

    return { complaints: paginated, total };
  }

  async updateComplaint(id: string, data: Partial<Complaint>): Promise<Complaint | null> {
    const complaint = MOCK_DB.complaints.get(id);
    if (!complaint) return null;

    const updated = {
      ...complaint,
      ...data,
      updated_at: new Date(),
    };

    MOCK_DB.complaints.set(id, updated);
    return updated;
  }

  async addComplaintTimeline(data: Omit<ComplaintTimeline, 'id' | 'created_at'>): Promise<ComplaintTimeline> {
    const timeline: ComplaintTimeline = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
    };

    const existing = MOCK_DB.complaint_timeline.get(data.complaint_id) || [];
    existing.push(timeline);
    MOCK_DB.complaint_timeline.set(data.complaint_id, existing);

    return timeline;
  }

  async getComplaintTimeline(complaintId: string): Promise<ComplaintTimeline[]> {
    return MOCK_DB.complaint_timeline.get(complaintId) || [];
  }

  async createInquiry(data: Omit<Inquiry, 'id' | 'created_at' | 'updated_at'>): Promise<Inquiry> {
    const inquiry: Inquiry = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date(),
    };
    MOCK_DB.inquiries.set(inquiry.complaint_id, inquiry);
    return inquiry;
  }

  async getInquiry(complaintId: string): Promise<Inquiry | null> {
    return MOCK_DB.inquiries.get(complaintId) || null;
  }

  async updateInquiry(complaintId: string, data: Partial<Inquiry>): Promise<Inquiry | null> {
    const inquiry = MOCK_DB.inquiries.get(complaintId);
    if (!inquiry) return null;

    const updated = {
      ...inquiry,
      ...data,
      updated_at: new Date(),
    };

    MOCK_DB.inquiries.set(complaintId, updated);
    return updated;
  }

  async createAggrievedWoman(data: Omit<AggrievedWoman, 'id' | 'created_at' | 'updated_at'>): Promise<AggrievedWoman> {
    const woman: AggrievedWoman = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date(),
    };
    MOCK_DB.aggrieved_women.set(woman.id, woman);
    return woman;
  }

  async getAggrievedWoman(id: string): Promise<AggrievedWoman | null> {
    return MOCK_DB.aggrieved_women.get(id) || null;
  }

  async getICCCommittee(organizationId: string): Promise<ICCCommittee | null> {
    for (const committee of MOCK_DB.icc_committees.values()) {
      if (committee.organization_id === organizationId && committee.status === 'active') {
        return committee;
      }
    }
    return null;
  }

  async getICCMembers(iccId: string): Promise<ICCMember[]> {
    return Array.from(MOCK_DB.icc_members.values()).filter(m => m.icc_id === iccId);
  }

  async addActionTaken(data: Omit<ActionTaken, 'id' | 'created_at' | 'updated_at'>): Promise<ActionTaken> {
    const action: ActionTaken = {
      ...data,
      id: this.generateId(),
      created_at: new Date(),
      updated_at: new Date(),
    };

    const existing = MOCK_DB.actions_taken.get(data.complaint_id) || [];
    existing.push(action);
    MOCK_DB.actions_taken.set(data.complaint_id, existing);

    return action;
  }

  async getActionsTaken(complaintId: string): Promise<ActionTaken[]> {
    return MOCK_DB.actions_taken.get(complaintId) || [];
  }

  async getInterimRelief(complaintId: string): Promise<InterimRelief | null> {
    return MOCK_DB.interim_relief.get(complaintId) || null;
  }

  async getEvidenceFiles(complaintId: string): Promise<EvidenceFile[]> {
    return MOCK_DB.evidence_files.get(complaintId) || [];
  }

  async getActiveSLAComplaints(organizationId: string): Promise<ActiveComplaintSLA[]> {
    const complaints = Array.from(MOCK_DB.complaints.values()).filter(
      c => c.organization_id === organizationId && 
      !['closed', 'withdrawn', 'dismissed'].includes(c.status)
    );

    return complaints.map(c => {
      const daysSinceFiling = Math.floor(
        (new Date().getTime() - c.filing_date.getTime()) / (1000 * 60 * 60 * 24)
      );

      let sla_status: 'acknowledgment_overdue' | 'inquiry_overdue' | 'action_pending' | 'on_track' = 'on_track';

      if (!c.acknowledgment_date && daysSinceFiling > 7) {
        sla_status = 'acknowledgment_overdue';
      } else if (c.inquiry_start_date && !c.inquiry_end_date && daysSinceFiling > 90) {
        sla_status = 'inquiry_overdue';
      } else if (c.status === 'action_recommended') {
        const actions = MOCK_DB.actions_taken.get(c.id) || [];
        if (!actions.some(a => a.is_implemented)) {
          sla_status = 'action_pending';
        }
      }

      return {
        id: c.id,
        complaint_id: c.complaint_id,
        filing_date: c.filing_date,
        status: c.status,
        acknowledgment_date: c.acknowledgment_date,
        inquiry_start_date: c.inquiry_start_date,
        inquiry_end_date: c.inquiry_end_date,
        days_since_filing: daysSinceFiling,
        sla_status,
        severity: c.severity,
        respondent_name: c.respondent_name,
      };
    });
  }

  async addAuditLog(data: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    const log: AuditLog = {
      ...data,
      id: this.generateId(),
      timestamp: new Date(),
    };
    MOCK_DB.audit_logs.push(log);
  }

  async getAuditLogs(filters: {
    user_id?: string;
    table_name?: string;
    record_id?: string;
    from_date?: Date;
    to_date?: Date;
    limit?: number;
  }): Promise<AuditLog[]> {
    let logs = [...MOCK_DB.audit_logs];

    if (filters.user_id) {
      logs = logs.filter(l => l.user_id === filters.user_id);
    }
    if (filters.table_name) {
      logs = logs.filter(l => l.table_name === filters.table_name);
    }
    if (filters.record_id) {
      logs = logs.filter(l => l.record_id === filters.record_id);
    }
    if (filters.from_date) {
      logs = logs.filter(l => l.timestamp >= filters.from_date!);
    }
    if (filters.to_date) {
      logs = logs.filter(l => l.timestamp <= filters.to_date!);
    }

    logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const limit = filters.limit || 100;
    return logs.slice(0, limit);
  }

  async getNewComplaints(): Promise<{
    id: string;
    complaint_id: string;
    filing_date: Date;
    status: string;
    harassment_type: string;
    severity: string | null;
    respondent_name: string;
    is_anonymous: boolean;
    tracking_id: string | null;
    hours_since_filing: number;
    category: string;
  }[]> {
    const complaints = Array.from(MOCK_DB.complaints.values()).filter(
      c => c.status === 'submitted' && !c.acknowledgment_date
    );

    return complaints.map(c => {
      const hoursSinceFiling = (new Date().getTime() - c.filing_date.getTime()) / (1000 * 60 * 60);
      const isPOSH = ['physical_contact', 'demand_sexual_favours', 'sexually_coloured_remarks', 'showing_pornography', 'other_unwelcome_physical_verbal_nonverbal_conduct'].includes(c.harassment_type);

      return {
        id: c.id,
        complaint_id: c.complaint_id,
        filing_date: c.filing_date,
        status: c.status as string,
        harassment_type: c.harassment_type as string,
        severity: (c.severity as string) || null,
        respondent_name: c.respondent_name,
        is_anonymous: c.is_anonymous,
        tracking_id: c.tracking_id || null,
        hours_since_filing: hoursSinceFiling,
        category: isPOSH ? 'POSH' : 'Other',
      };
    }).sort((a, b) => b.filing_date.getTime() - a.filing_date.getTime());
  }

  generateComplaintId(location: string, year: number): string {
    const complaints = Array.from(MOCK_DB.complaints.values()).filter(c => {
      const filingYear = c.filing_date.getFullYear();
      return filingYear === year;
    });

    const count = complaints.length + 1;
    return `POSH/${location.toUpperCase()}/${year}/${String(count).padStart(4, '0')}`;
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

export const db = new DatabaseClient();
