import type { 
  Organization, 
  Complaint, 
  AggrievedWoman,
  Inquiry,
  AuditLog,
  ComplaintTimeline,
  ActiveComplaintSLA
} from './types';
import { getMySQL } from './mysql-client';


export class MySQLRepository {
  private async logAudit(data: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    const mysql = getMySQL();
    await mysql.execute(
      `INSERT INTO audit_logs (id, user_id, action_type, table_name, record_id, old_value, new_value, ip_address, user_agent, is_sensitive_data)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.user_id || null,
        data.action_type,
        data.table_name,
        data.record_id || null,
        data.old_value ? JSON.stringify(data.old_value) : null,
        data.new_value ? JSON.stringify(data.new_value) : null,
        data.ip_address || null,
        data.user_agent || null,
        data.is_sensitive_data,
      ]
    );
  }

  async createUser(data: {
    employee_id?: string;
    email: string;
    password: string;
    name: string;
    phone?: string;
    role: string;
    department?: string;
    designation?: string;
  }): Promise<{ id: string; email: string; name: string; role: string }> {
    const mysql = getMySQL();
    const passwordHash = await mysql.hashPassword(data.password);

    await mysql.execute(
      `INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, department, designation)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.employee_id || null,
        data.email,
        passwordHash,
        data.name,
        data.phone || null,
        data.role,
        data.department || null,
        data.designation || null,
      ]
    );

    const newUser = await mysql.queryOne<any>(
      `SELECT id, email, name, role FROM users WHERE email = ?`,
      [data.email]
    );

    if (!newUser) {
      throw new Error('Failed to create user');
    }

    await this.logAudit({
      action_type: 'user_created',
      table_name: 'users',
      record_id: newUser.id,
      new_value: { email: data.email, name: data.name, role: data.role },
      is_sensitive_data: false,
    });

    return newUser;
  }

  async getUserByEmail(email: string): Promise<any | null> {
    const mysql = getMySQL();
    const user = await mysql.queryOne(
      `SELECT id, employee_id, email, password_hash, name, phone, role, department, designation, is_active, 
              failed_login_attempts, account_locked_until, two_factor_enabled
       FROM users WHERE email = ? AND is_active = TRUE`,
      [email]
    );
    return user;
  }

  async verifyUserPassword(email: string, password: string): Promise<any | null> {
    const user = await this.getUserByEmail(email);
    if (!user) {
      return null;
    }

    if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
      throw new Error('Account is locked. Please try again later.');
    }

    const mysql = getMySQL();
    const isValid = await mysql.verifyPassword(password, user.password_hash);

    if (!isValid) {
      await mysql.execute(
        `UPDATE users SET failed_login_attempts = failed_login_attempts + 1,
                          account_locked_until = CASE 
                            WHEN failed_login_attempts >= 4 THEN DATE_ADD(NOW(), INTERVAL 30 MINUTE)
                            ELSE NULL
                          END
         WHERE email = ?`,
        [email]
      );
      return null;
    }

    await mysql.execute(
      `UPDATE users SET failed_login_attempts = 0, account_locked_until = NULL, last_login = NOW()
       WHERE email = ?`,
      [email]
    );

    delete user.password_hash;
    return user;
  }

  async createOrganization(data: Omit<Organization, 'id' | 'created_at' | 'updated_at'>): Promise<Organization> {
    const mysql = getMySQL();
    
    await mysql.execute(
      `INSERT INTO organizations (id, name, registration_number, total_employees, aggrieved_women_count,
        head_office_address, district, state, district_officer_name, district_officer_contact,
        applicable_law, gst_number, cin_number, establishment_date)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.registration_number || null,
        data.total_employees,
        data.aggrieved_women_count,
        data.head_office_address,
        data.district,
        data.state,
        data.district_officer_name || null,
        data.district_officer_contact || null,
        data.applicable_law,
        data.gst_number || null,
        data.cin_number || null,
        data.establishment_date || null,
      ]
    );

    const org = await mysql.queryOne<Organization>(
      `SELECT * FROM organizations WHERE id = LAST_INSERT_ID()`
    );

    if (!org) {
      throw new Error('Failed to create organization');
    }

    await this.logAudit({
      action_type: 'organization_created',
      table_name: 'organizations',
      record_id: org.id,
      new_value: { name: org.name },
      is_sensitive_data: false,
    });

    return org;
  }

  async getOrganization(id: string): Promise<Organization | null> {
    const mysql = getMySQL();
    return mysql.queryOne<Organization>(
      `SELECT * FROM organizations WHERE id = ? AND deleted_at IS NULL`,
      [id]
    );
  }

  async createComplaint(data: Omit<Complaint, 'id' | 'created_at' | 'updated_at'>): Promise<Complaint> {
    const mysql = getMySQL();

    return mysql.transaction(async (conn) => {
      await conn.execute(
        `INSERT INTO complaints (id, complaint_id, organization_id, aggrieved_woman_id, filing_date,
          filing_mode, is_anonymous, tracking_id, incident_date, incident_time, incident_location,
          harassment_type, is_repeat_incident, previous_incident_details, respondent_name,
          respondent_designation, respondent_department, respondent_relation, witness_details,
          description, status, conciliation_opted, is_false_complaint, severity, impact_on_aggrieved)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.complaint_id,
          data.organization_id,
          data.aggrieved_woman_id || null,
          data.filing_date,
          data.filing_mode,
          data.is_anonymous,
          data.tracking_id || null,
          data.incident_date,
          data.incident_time || null,
          data.incident_location,
          data.harassment_type,
          data.is_repeat_incident,
          data.previous_incident_details || null,
          data.respondent_name,
          data.respondent_designation || null,
          data.respondent_department || null,
          data.respondent_relation || null,
          JSON.stringify(data.witness_details),
          data.description,
          data.status,
          data.conciliation_opted,
          data.is_false_complaint,
          data.severity || null,
          data.impact_on_aggrieved || null,
        ]
      );

      const [complaints] = await conn.query<any[]>(
        `SELECT * FROM complaints WHERE id = LAST_INSERT_ID()`
      );
      const complaint = complaints[0];

      await conn.execute(
        `INSERT INTO complaint_timeline (id, complaint_id, event_type, description, is_statutory_deadline)
         VALUES (UUID(), ?, 'complaint_filed', ?, FALSE)`,
        [complaint.id, `Complaint filed via ${data.filing_mode}`]
      );

      await this.logAudit({
        action_type: 'complaint_created',
        table_name: 'complaints',
        record_id: complaint.id,
        new_value: { complaint_id: complaint.complaint_id, status: complaint.status },
        is_sensitive_data: true,
      });

      return complaint;
    });
  }

  async getComplaint(id: string): Promise<Complaint | null> {
    const mysql = getMySQL();
    const complaint = await mysql.queryOne<any>(
      `SELECT * FROM complaints WHERE id = ?`,
      [id]
    );

    if (complaint && complaint.witness_details) {
      complaint.witness_details = JSON.parse(complaint.witness_details);
    }

    return complaint;
  }

  async getComplaintByComplaintId(complaintId: string): Promise<Complaint | null> {
    const mysql = getMySQL();
    const complaint = await mysql.queryOne<any>(
      `SELECT * FROM complaints WHERE complaint_id = ?`,
      [complaintId]
    );

    if (complaint && complaint.witness_details) {
      complaint.witness_details = JSON.parse(complaint.witness_details);
    }

    return complaint;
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
    const mysql = getMySQL();
    
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (filters.organization_id) {
      whereConditions.push('organization_id = ?');
      params.push(filters.organization_id);
    }
    if (filters.status) {
      whereConditions.push('status = ?');
      params.push(filters.status);
    }
    if (filters.severity) {
      whereConditions.push('severity = ?');
      params.push(filters.severity);
    }
    if (filters.from_date) {
      whereConditions.push('filing_date >= ?');
      params.push(filters.from_date);
    }
    if (filters.to_date) {
      whereConditions.push('filing_date <= ?');
      params.push(filters.to_date);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const [countResult] = await mysql.query<any[]>(
      `SELECT COUNT(*) as total FROM complaints ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const limit = filters.limit || 50;
    const offset = filters.offset || 0;

    const complaintsResult = await mysql.query(
      `SELECT * FROM complaints ${whereClause} ORDER BY filing_date DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { complaints: complaintsResult, total };
  }

  async updateComplaint(
    id: string,
    data: Partial<Complaint>,
    userId?: string
  ): Promise<Complaint | null> {
    const mysql = getMySQL();

    const oldComplaint = await this.getComplaint(id);
    if (!oldComplaint) {
      return null;
    }

    const updates: string[] = [];
    const params: any[] = [];

    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'created_at' && key !== 'updated_at') {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    });

    if (updates.length === 0) {
      return oldComplaint;
    }

    params.push(id);

    await mysql.execute(
      `UPDATE complaints SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`,
      params
    );

    const updated = await this.getComplaint(id);

    await this.logAudit({
      user_id: userId,
      action_type: 'complaint_updated',
      table_name: 'complaints',
      record_id: id,
      old_value: { status: oldComplaint.status },
      new_value: { status: updated?.status },
      is_sensitive_data: true,
    });

    return updated;
  }

  async addComplaintTimeline(
    data: Omit<ComplaintTimeline, 'id' | 'created_at'>
  ): Promise<ComplaintTimeline> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO complaint_timeline (id, complaint_id, event_type, event_date, performed_by_user_id,
        days_elapsed_since_filing, description, attachments, is_statutory_deadline)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.complaint_id,
        data.event_type,
        data.event_date || new Date(),
        data.performed_by_user_id || null,
        data.days_elapsed_since_filing || null,
        data.description || null,
        JSON.stringify(data.attachments),
        data.is_statutory_deadline,
      ]
    );

    const timeline = await mysql.queryOne<ComplaintTimeline>(
      `SELECT * FROM complaint_timeline WHERE id = LAST_INSERT_ID()`
    );

    if (!timeline) {
      throw new Error('Failed to create timeline entry');
    }

    return timeline;
  }

  async getComplaintTimeline(complaintId: string): Promise<ComplaintTimeline[]> {
    const mysql = getMySQL();
    const result = await mysql.query(
      `SELECT * FROM complaint_timeline WHERE complaint_id = ? ORDER BY event_date ASC`,
      [complaintId]
    );
    return result as ComplaintTimeline[];
  }

  async createInquiry(data: Omit<Inquiry, 'id' | 'created_at' | 'updated_at'>): Promise<Inquiry> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO inquiries (id, complaint_id, inquiry_committee_members, inquiry_start_date,
        scheduled_completion_date, aggrieved_statement_recorded, respondent_statement_recorded,
        witnesses_examined)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.complaint_id,
        JSON.stringify(data.inquiry_committee_members),
        data.inquiry_start_date,
        data.scheduled_completion_date,
        data.aggrieved_statement_recorded,
        data.respondent_statement_recorded,
        JSON.stringify(data.witnesses_examined),
      ]
    );

    const inquiry = await mysql.queryOne<Inquiry>(
      `SELECT * FROM inquiries WHERE id = LAST_INSERT_ID()`
    );

    if (!inquiry) {
      throw new Error('Failed to create inquiry');
    }

    return inquiry;
  }

  async getInquiry(complaintId: string): Promise<Inquiry | null> {
    const mysql = getMySQL();
    return mysql.queryOne<Inquiry>(
      `SELECT * FROM inquiries WHERE complaint_id = ?`,
      [complaintId]
    );
  }

  async updateInquiry(
    complaintId: string,
    data: Partial<Inquiry>,
    userId?: string
  ): Promise<Inquiry | null> {
    const mysql = getMySQL();

    const updates: string[] = [];
    const params: any[] = [];

    Object.entries(data).forEach(([key, value]) => {
      if (key !== 'id' && key !== 'complaint_id' && key !== 'created_at' && key !== 'updated_at') {
        updates.push(`${key} = ?`);
        if (typeof value === 'object' && value !== null && !(value instanceof Date)) {
          params.push(JSON.stringify(value));
        } else {
          params.push(value);
        }
      }
    });

    if (updates.length === 0) {
      return this.getInquiry(complaintId);
    }

    params.push(complaintId);

    await mysql.execute(
      `UPDATE inquiries SET ${updates.join(', ')}, updated_at = NOW() WHERE complaint_id = ?`,
      params
    );

    return this.getInquiry(complaintId);
  }

  async createAggrievedWoman(
    data: Omit<AggrievedWoman, 'id' | 'created_at' | 'updated_at'>
  ): Promise<AggrievedWoman> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO aggrieved_women (id, employee_id, name, email, phone, department, designation,
        date_of_joining, reporting_manager, is_contract_employee, vendor_name, emergency_contact_name,
        emergency_contact_phone, preferred_language, requires_support_person, encrypted_personal_details)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.employee_id || null,
        data.name,
        data.email || null,
        data.phone || null,
        data.department || null,
        data.designation || null,
        data.date_of_joining || null,
        data.reporting_manager || null,
        data.is_contract_employee,
        data.vendor_name || null,
        data.emergency_contact_name || null,
        data.emergency_contact_phone || null,
        data.preferred_language,
        data.requires_support_person,
        data.encrypted_personal_details || null,
      ]
    );

    const woman = await mysql.queryOne<AggrievedWoman>(
      `SELECT * FROM aggrieved_women WHERE id = LAST_INSERT_ID()`
    );

    if (!woman) {
      throw new Error('Failed to create aggrieved woman record');
    }

    return woman;
  }

  async getAggrievedWoman(id: string): Promise<AggrievedWoman | null> {
    const mysql = getMySQL();
    return mysql.queryOne<AggrievedWoman>(
      `SELECT * FROM aggrieved_women WHERE id = ?`,
      [id]
    );
  }

  async getActiveSLAComplaints(organizationId: string): Promise<ActiveComplaintSLA[]> {
    const mysql = getMySQL();
    const result = await mysql.query(
      `SELECT * FROM v_active_complaints_sla WHERE id IN (
        SELECT id FROM complaints WHERE organization_id = ?
      ) ORDER BY days_since_filing DESC`,
      [organizationId]
    );
    return result as ActiveComplaintSLA[];
  }

  async getNewComplaints(): Promise<any[]> {
    const mysql = getMySQL();
    
    const complaints = await mysql.query<any[]>(
      `SELECT 
        id,
        complaint_id,
        filing_date,
        status,
        harassment_type,
        severity,
        respondent_name,
        is_anonymous,
        tracking_id,
        TIMESTAMPDIFF(HOUR, filing_date, NOW()) as hours_since_filing,
        CASE 
          WHEN harassment_type IN ('physical_contact', 'demand_sexual_favours', 
                                   'sexually_coloured_remarks', 'showing_pornography',
                                   'other_unwelcome_physical_verbal_nonverbal_conduct')
          THEN 'POSH'
          ELSE 'Other'
        END as category
       FROM complaints 
       WHERE status = 'submitted' AND acknowledgment_date IS NULL
       ORDER BY filing_date DESC`
    );

    return complaints;
  }

  async addAuditLog(data: Omit<AuditLog, 'id' | 'timestamp'>): Promise<void> {
    await this.logAudit(data);
  }

  async getAuditLogs(filters: {
    user_id?: string;
    table_name?: string;
    record_id?: string;
    from_date?: Date;
    to_date?: Date;
    limit?: number;
  }): Promise<AuditLog[]> {
    const mysql = getMySQL();
    
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (filters.user_id) {
      whereConditions.push('user_id = ?');
      params.push(filters.user_id);
    }
    if (filters.table_name) {
      whereConditions.push('table_name = ?');
      params.push(filters.table_name);
    }
    if (filters.record_id) {
      whereConditions.push('record_id = ?');
      params.push(filters.record_id);
    }
    if (filters.from_date) {
      whereConditions.push('timestamp >= ?');
      params.push(filters.from_date);
    }
    if (filters.to_date) {
      whereConditions.push('timestamp <= ?');
      params.push(filters.to_date);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const limit = filters.limit || 100;

    const result = await mysql.query(
      `SELECT * FROM audit_logs ${whereClause} ORDER BY timestamp DESC LIMIT ?`,
      [...params, limit]
    );
    return result as AuditLog[];
  }

  async generateComplaintId(location: string, year: number): Promise<string> {
    const mysql = getMySQL();
    
    const [result] = await mysql.query<any[]>(
      `SELECT COUNT(*) as count FROM complaints 
       WHERE YEAR(filing_date) = ?`,
      [year]
    );

    const count = result[0].count + 1;
    return `POSH/${location.toUpperCase()}/${year}/${String(count).padStart(4, '0')}`;
  }

  async getMessages(filters: {
    complaintId?: string;
    userId?: string;
    messageType?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: any[]; pagination: any }> {
    const mysql = getMySQL();
    
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (filters.complaintId) {
      whereConditions.push('m.complaint_id = ?');
      params.push(filters.complaintId);
    }
    if (filters.userId) {
      whereConditions.push('(m.sender_id = ? OR m.recipient_id = ?)');
      params.push(filters.userId, filters.userId);
    }
    if (filters.messageType && filters.messageType !== 'all') {
      whereConditions.push('m.message_type = ?');
      params.push(filters.messageType);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const [countResult] = await mysql.query<any[]>(
      `SELECT COUNT(*) as total FROM messages m ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const limit = filters.limit || 50;
    const page = filters.page || 1;
    const offset = (page - 1) * limit;

    const messagesResult = await mysql.query<any[]>(
      `SELECT 
        m.*,
        c.complaint_id as caseId,
        sender.name as sender_name,
        sender.role as sender_role,
        recipient.name as recipient_name,
        recipient.role as recipient_role
       FROM messages m
       LEFT JOIN complaints c ON m.complaint_id = c.id
       LEFT JOIN users sender ON m.sender_id = sender.id
       LEFT JOIN users recipient ON m.recipient_id = recipient.id
       ${whereClause} 
       ORDER BY m.sent_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const formattedMessages = messagesResult.map((msg: any) => ({
      id: msg.id,
      complaintId: msg.complaint_id,
      caseId: msg.caseId,
      sender: {
        id: msg.sender_id,
        name: msg.sender_name,
        role: msg.sender_role,
      },
      recipient: {
        id: msg.recipient_id,
        name: msg.recipient_name,
        role: msg.recipient_role,
      },
      subject: msg.subject,
      message: msg.message,
      messageType: msg.message_type,
      status: msg.status,
      sentAt: msg.sent_at,
      readAt: msg.read_at,
    }));

    return {
      data: formattedMessages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createMessage(data: {
    complaintId: string;
    senderId: string;
    recipientId: string;
    subject: string;
    message: string;
    messageType: string;
  }): Promise<string> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO messages (id, complaint_id, sender_id, recipient_id, subject, message, message_type, status)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, 'delivered')`,
      [
        data.complaintId,
        data.senderId,
        data.recipientId,
        data.subject,
        data.message,
        data.messageType,
      ]
    );

    const message = await mysql.queryOne<any>(
      `SELECT id FROM messages WHERE complaint_id = ? AND sender_id = ? ORDER BY sent_at DESC LIMIT 1`,
      [data.complaintId, data.senderId]
    );

    if (!message) {
      throw new Error('Failed to create message');
    }

    await this.logAudit({
      user_id: data.senderId,
      action_type: 'message_sent',
      table_name: 'messages',
      record_id: message.id,
      new_value: { subject: data.subject, messageType: data.messageType },
      is_sensitive_data: false,
    });

    return message.id;
  }

  async getInterimRelief(complaintId: string): Promise<any | null> {
    const mysql = getMySQL();
    return mysql.queryOne<any>(
      `SELECT * FROM interim_relief WHERE complaint_id = ? ORDER BY granted_date DESC LIMIT 1`,
      [complaintId]
    );
  }

  async getActionsTaken(complaintId: string): Promise<any[]> {
    const mysql = getMySQL();
    const result = await mysql.query(
      `SELECT * FROM actions_taken WHERE complaint_id = ? ORDER BY action_recommended_date DESC`,
      [complaintId]
    );
    return result as any[];
  }

  async addActionTaken(data: {
    complaint_id: string;
    action_category: string;
    action_type: string;
    action_recommended_date: Date;
    action_approved_by: string;
    action_implementation_date: Date;
    implementation_proof_file_id?: string;
    is_implemented: boolean;
    appeal_filed: boolean;
  }): Promise<{ id: string }> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO actions_taken (id, complaint_id, action_category, action_type, action_recommended_date,
        action_approved_by, action_implementation_date, implementation_proof_file_id, is_implemented, appeal_filed)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.complaint_id,
        data.action_category,
        data.action_type,
        data.action_recommended_date,
        data.action_approved_by,
        data.action_implementation_date,
        data.implementation_proof_file_id || null,
        data.is_implemented,
        data.appeal_filed,
      ]
    );

    const action = await mysql.queryOne<any>(
      `SELECT id FROM actions_taken WHERE complaint_id = ? ORDER BY created_at DESC LIMIT 1`,
      [data.complaint_id]
    );

    if (!action) {
      throw new Error('Failed to create action');
    }

    return action;
  }

  async getDocuments(filters: {
    complaintId?: string;
    fileType?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: any[]; pagination: any }> {
    const mysql = getMySQL();
    
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (filters.complaintId) {
      whereConditions.push('d.complaint_id = ?');
      params.push(filters.complaintId);
    }
    if (filters.fileType) {
      whereConditions.push('d.file_type LIKE ?');
      params.push(`%${filters.fileType}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const [countResult] = await mysql.query<any[]>(
      `SELECT COUNT(*) as total FROM documents d ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const limit = filters.limit || 50;
    const page = filters.page || 1;
    const offset = (page - 1) * limit;

    const documentsResult = await mysql.query<any[]>(
      `SELECT 
        d.*,
        c.complaint_id as caseId,
        u.name as uploader_name
       FROM documents d
       LEFT JOIN complaints c ON d.complaint_id = c.id
       LEFT JOIN users u ON d.uploaded_by = u.id
       ${whereClause} 
       ORDER BY d.upload_date DESC 
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const formattedDocuments = documentsResult.map((doc: any) => ({
      id: doc.id,
      complaintId: doc.complaint_id,
      caseId: doc.caseId,
      fileName: doc.file_name,
      fileType: doc.file_type,
      fileSize: doc.file_size,
      uploadDate: doc.upload_date,
      uploadedBy: {
        id: doc.uploaded_by,
        name: doc.uploader_name,
      },
      isAdmissible: doc.is_admissible,
      category: doc.category,
    }));

    return {
      data: formattedDocuments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getAnnualReportData(params: {
    startDate: string;
    endDate: string;
    organizationId?: string;
  }): Promise<{
    organizationName: string;
    registeredOffice: string;
    totalComplaints: number;
    disposedComplaints: number;
    casesPending90Days: number;
    natureOfAction: string;
    workshopsCount: number;
    complaintsDetails: Array<{
      dateOfComplaint: string;
      dateOfFinalReport: string | null;
      actionRecommended: string | null;
    }>;
    workshopsDetails: Array<{
      date: string;
      description: string;
      employeesCovered: number;
    }>;
    committeeMembers: Array<{
      name: string;
      designation: string;
      contactDetails: string;
      memberType: string;
    }>;
  }> {
    const mysql = getMySQL();
    const orgId = params.organizationId || 'b2c88101-7e1b-4e72-afc8-52eb86a670ca';

    const orgResult = await mysql.queryOne<any>(
      `SELECT name, head_office_address FROM organizations WHERE id = ?`,
      [orgId]
    );

    const totalComplaintsResult = await mysql.queryOne<any>(
      `SELECT COUNT(*) as count FROM complaints 
       WHERE organization_id = ? 
       AND filing_date BETWEEN ? AND ?`,
      [orgId, params.startDate, params.endDate]
    );

    const disposedComplaintsResult = await mysql.queryOne<any>(
      `SELECT COUNT(*) as count FROM complaints 
       WHERE organization_id = ? 
       AND filing_date BETWEEN ? AND ?
       AND status IN ('action_taken', 'closed', 'dismissed', 'withdrawn')`,
      [orgId, params.startDate, params.endDate]
    );

    const pending90DaysResult = await mysql.queryOne<any>(
      `SELECT COUNT(*) as count FROM complaints 
       WHERE organization_id = ? 
       AND filing_date BETWEEN ? AND ?
       AND status NOT IN ('action_taken', 'closed', 'dismissed', 'withdrawn')
       AND DATEDIFF(NOW(), filing_date) > 90`,
      [orgId, params.startDate, params.endDate]
    );

    const complaintsDetailsResult = await mysql.query<any[]>(
      `SELECT 
        c.filing_date,
        i.inquiry_report_submitted_date,
        i.recommended_action
       FROM complaints c
       LEFT JOIN inquiries i ON c.id = i.complaint_id
       WHERE c.organization_id = ? 
       AND c.filing_date BETWEEN ? AND ?
       ORDER BY c.filing_date DESC`,
      [orgId, params.startDate, params.endDate]
    );

    const workshopsResult = await mysql.query<any[]>(
      `SELECT 
        program_date,
        topics_covered,
        participants_count
       FROM awareness_programs
       WHERE organization_id = ? 
       AND program_date BETWEEN ? AND ?
       ORDER BY program_date DESC`,
      [orgId, params.startDate, params.endDate]
    );

    const workshopsCountResult = await mysql.queryOne<any>(
      `SELECT COUNT(*) as count FROM awareness_programs 
       WHERE organization_id = ? 
       AND program_date BETWEEN ? AND ?`,
      [orgId, params.startDate, params.endDate]
    );

    const committeeResult = await mysql.query<any[]>(
      `SELECT 
        u.name,
        u.designation,
        u.email,
        u.phone,
        im.member_type,
        im.gender
       FROM icc_members im
       JOIN users u ON im.user_id = u.id
       JOIN icc_committees ic ON im.icc_id = ic.id
       WHERE ic.organization_id = ? 
       AND ic.status = 'active'
       ORDER BY 
         CASE im.member_type
           WHEN 'presiding_officer' THEN 1
           WHEN 'employee_member' THEN 2
           WHEN 'external_member' THEN 3
         END`,
      [orgId]
    );

    const actionsResult = await mysql.queryOne<any>(
      `SELECT COUNT(*) as count FROM actions_taken at
       JOIN complaints c ON at.complaint_id = c.id
       WHERE c.organization_id = ? 
       AND c.filing_date BETWEEN ? AND ?
       AND at.is_implemented = TRUE`,
      [orgId, params.startDate, params.endDate]
    );

    return {
      organizationName: orgResult?.name || 'Not Available',
      registeredOffice: orgResult?.head_office_address || 'Not Available',
      totalComplaints: totalComplaintsResult?.count || 0,
      disposedComplaints: disposedComplaintsResult?.count || 0,
      casesPending90Days: pending90DaysResult?.count || 0,
      natureOfAction: actionsResult?.count > 0 ? `${actionsResult.count} action(s) implemented` : 'Not applicable',
      workshopsCount: workshopsCountResult?.count || 0,
      complaintsDetails: complaintsDetailsResult.map((complaint: any) => ({
        dateOfComplaint: complaint.filing_date ? new Date(complaint.filing_date).toLocaleDateString('en-IN') : 'Not Available',
        dateOfFinalReport: complaint.inquiry_report_submitted_date 
          ? new Date(complaint.inquiry_report_submitted_date).toLocaleDateString('en-IN') 
          : null,
        actionRecommended: complaint.recommended_action || null,
      })),
      workshopsDetails: workshopsResult.map((workshop: any) => ({
        date: workshop.program_date ? new Date(workshop.program_date).toLocaleDateString('en-IN') : 'Not Available',
        description: Array.isArray(workshop.topics_covered) 
          ? workshop.topics_covered.join(', ') 
          : workshop.topics_covered || 'Training on POSH Act',
        employeesCovered: workshop.participants_count || 0,
      })),
      committeeMembers: committeeResult.map((member: any) => ({
        name: member.name || 'Not Available',
        designation: member.designation || 'Not Available',
        contactDetails: member.email || member.phone || 'NIL',
        memberType: member.member_type === 'presiding_officer' 
          ? 'Presiding Officer' 
          : member.member_type === 'external_member'
            ? 'External'
            : 'Internal',
      })),
    };
  }
}

export const mysqlRepository = new MySQLRepository();
export default mysqlRepository;
