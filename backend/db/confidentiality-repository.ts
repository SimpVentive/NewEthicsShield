import { getMySQL } from './mysql-client';
import type {
  PoshRole,
  AccessLevel,
  ConfidentialityEventType,
  ConfidentialityDeclaration,
  ConfidentialityAccessLog,
  BreachAlert,
  BreachSeverity,
  BreachStatus,
  CaseAccessRule,
} from './confidentiality-types';
import { POSH_ACCESS_RULES } from './confidentiality-types';

export class ConfidentialityRepository {
  async getUserCaseRole(userId: string, caseId: string): Promise<PoshRole | null> {
    const mysql = getMySQL();
    const assignment = await mysql.queryOne<{ role: PoshRole }>(
      `SELECT role FROM case_role_assignments 
       WHERE user_id = ? AND case_id = ? AND is_active = TRUE
       ORDER BY assigned_at DESC LIMIT 1`,
      [userId, caseId]
    );
    return assignment?.role || null;
  }

  async assignCaseRole(data: {
    userId: string;
    caseId: string;
    role: PoshRole;
    assignedBy?: string;
  }): Promise<void> {
    const mysql = getMySQL();
    await mysql.execute(
      `INSERT INTO case_role_assignments (id, user_id, case_id, role, assigned_by)
       VALUES (UUID(), ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE is_active = TRUE, revoked_at = NULL, assigned_by = VALUES(assigned_by)`,
      [data.userId, data.caseId, data.role, data.assignedBy || null]
    );
    console.log(`[Confidentiality] Role ${data.role} assigned to user ${data.userId} for case ${data.caseId}`);
  }

  async revokeCaseRole(userId: string, caseId: string, role: PoshRole): Promise<void> {
    const mysql = getMySQL();
    await mysql.execute(
      `UPDATE case_role_assignments SET is_active = FALSE, revoked_at = NOW()
       WHERE user_id = ? AND case_id = ? AND role = ?`,
      [userId, caseId, role]
    );
  }

  async getCaseRoleAssignments(caseId: string): Promise<Array<{ userId: string; role: PoshRole; userName?: string }>> {
    const mysql = getMySQL();
    const results = await mysql.query<any>(
      `SELECT cra.user_id as userId, cra.role, u.name as userName
       FROM case_role_assignments cra
       LEFT JOIN users u ON cra.user_id = u.id
       WHERE cra.case_id = ? AND cra.is_active = TRUE`,
      [caseId]
    );
    return results;
  }

  getAccessRules(role: PoshRole): CaseAccessRule {
    return POSH_ACCESS_RULES[role] || POSH_ACCESS_RULES.complainant;
  }

  async checkAccess(userId: string, caseId: string): Promise<{
    hasAccess: boolean;
    role: PoshRole | null;
    rules: CaseAccessRule | null;
    requiresDeclaration: boolean;
    hasActiveDeclaration: boolean;
    accessLevel: AccessLevel;
  }> {
    const role = await this.getUserCaseRole(userId, caseId);

    if (!role) {
      return {
        hasAccess: false,
        role: null,
        rules: null,
        requiresDeclaration: false,
        hasActiveDeclaration: false,
        accessLevel: 'none',
      };
    }

    const rules = this.getAccessRules(role);
    const hasActiveDeclaration = rules.requires_declaration
      ? await this.hasValidDeclaration(userId, caseId)
      : true;

    const hasAccess = rules.can_view_case && (!rules.requires_declaration || hasActiveDeclaration);

    let accessLevel: AccessLevel = 'none';
    if (hasAccess) {
      if (rules.can_view_complainant_identity && rules.can_view_respondent_identity) {
        accessLevel = 'full';
      } else if (rules.can_view_complainant_identity || rules.can_view_respondent_identity) {
        accessLevel = 'masked';
      } else {
        accessLevel = 'restricted';
      }
    }

    return {
      hasAccess,
      role,
      rules,
      requiresDeclaration: rules.requires_declaration,
      hasActiveDeclaration,
      accessLevel,
    };
  }

  async hasValidDeclaration(userId: string, caseId: string): Promise<boolean> {
    const mysql = getMySQL();
    const declaration = await mysql.queryOne<{ id: string }>(
      `SELECT id FROM confidentiality_declarations
       WHERE user_id = ? AND case_id = ? AND status = 'signed' AND expires_at > NOW()
       LIMIT 1`,
      [userId, caseId]
    );
    return !!declaration;
  }

  async getDeclaration(userId: string, caseId: string): Promise<ConfidentialityDeclaration | null> {
    const mysql = getMySQL();
    return mysql.queryOne<ConfidentialityDeclaration>(
      `SELECT * FROM confidentiality_declarations
       WHERE user_id = ? AND case_id = ? 
       ORDER BY created_at DESC LIMIT 1`,
      [userId, caseId]
    );
  }

  async createDeclaration(data: {
    userId: string;
    caseId: string;
    declarationText: string;
    expiresInDays?: number;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<ConfidentialityDeclaration> {
    const mysql = getMySQL();
    const expiresInDays = data.expiresInDays || 30;

    await mysql.execute(
      `UPDATE confidentiality_declarations SET status = 'expired' 
       WHERE user_id = ? AND case_id = ? AND status = 'signed'`,
      [data.userId, data.caseId]
    );

    await mysql.execute(
      `INSERT INTO confidentiality_declarations 
       (id, user_id, case_id, declaration_text, expires_at, ip_address, user_agent, status)
       VALUES (UUID(), ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY), ?, ?, 'pending')`,
      [
        data.userId,
        data.caseId,
        data.declarationText,
        expiresInDays,
        data.ipAddress || null,
        data.userAgent || null,
      ]
    );

    const declaration = await mysql.queryOne<ConfidentialityDeclaration>(
      `SELECT * FROM confidentiality_declarations 
       WHERE user_id = ? AND case_id = ? ORDER BY created_at DESC LIMIT 1`,
      [data.userId, data.caseId]
    );

    if (!declaration) {
      throw new Error('Failed to create declaration');
    }

    return declaration;
  }

  async signDeclaration(declarationId: string, digitalSignature: string): Promise<ConfidentialityDeclaration> {
    const mysql = getMySQL();
    await mysql.execute(
      `UPDATE confidentiality_declarations 
       SET status = 'signed', signed_at = NOW(), digital_signature = ?
       WHERE id = ? AND status = 'pending'`,
      [digitalSignature, declarationId]
    );

    const declaration = await mysql.queryOne<ConfidentialityDeclaration>(
      `SELECT * FROM confidentiality_declarations WHERE id = ?`,
      [declarationId]
    );

    if (!declaration) {
      throw new Error('Declaration not found');
    }

    await this.logAccess({
      userId: declaration.user_id,
      userRole: 'icc_member',
      caseId: declaration.case_id,
      eventType: 'declaration_signed',
      resourceType: 'confidentiality_declaration',
      resourceId: declarationId,
      accessLevel: 'full',
      wasAuthorized: true,
    });

    return declaration;
  }

  async revokeDeclaration(declarationId: string, revokedBy: string, reason: string): Promise<void> {
    const mysql = getMySQL();
    await mysql.execute(
      `UPDATE confidentiality_declarations 
       SET status = 'revoked', revoked_at = NOW(), revoked_by = ?, revoke_reason = ?
       WHERE id = ?`,
      [revokedBy, reason, declarationId]
    );

    const declaration = await mysql.queryOne<ConfidentialityDeclaration>(
      `SELECT * FROM confidentiality_declarations WHERE id = ?`,
      [declarationId]
    );

    if (declaration) {
      await this.logAccess({
        userId: revokedBy,
        userRole: 'admin',
        caseId: declaration.case_id,
        eventType: 'declaration_revoked',
        resourceType: 'confidentiality_declaration',
        resourceId: declarationId,
        accessLevel: 'full',
        wasAuthorized: true,
        metadata: { reason, revokedUserId: declaration.user_id },
      });
    }
  }

  async logAccess(data: {
    userId: string;
    userRole: PoshRole | string;
    caseId: string;
    eventType: ConfidentialityEventType;
    resourceType: string;
    resourceId?: string;
    accessLevel: AccessLevel;
    wasAuthorized: boolean;
    ipAddress?: string;
    userAgent?: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const mysql = getMySQL();
    await mysql.execute(
      `INSERT INTO confidentiality_access_logs 
       (id, user_id, user_role, case_id, event_type, resource_type, resource_id, 
        access_level, was_authorized, ip_address, user_agent, metadata)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.userId,
        data.userRole,
        data.caseId,
        data.eventType,
        data.resourceType,
        data.resourceId || null,
        data.accessLevel,
        data.wasAuthorized,
        data.ipAddress || null,
        data.userAgent || null,
        data.metadata ? JSON.stringify(data.metadata) : null,
      ]
    );

    if (!data.wasAuthorized) {
      await this.createBreachAlert({
        caseId: data.caseId,
        triggeredByUserId: data.userId,
        eventType: data.eventType,
        severity: data.eventType === 'screenshot_attempted' ? 'critical' : 'high',
        description: `Unauthorized ${data.eventType} by user ${data.userId} on ${data.resourceType}${data.resourceId ? ` (${data.resourceId})` : ''}`,
        evidence: {
          eventType: data.eventType,
          resourceType: data.resourceType,
          resourceId: data.resourceId,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          timestamp: new Date().toISOString(),
        },
      });
    }

    console.log(`[Confidentiality] Access logged: ${data.eventType} by ${data.userId} on case ${data.caseId} (authorized: ${data.wasAuthorized})`);
  }

  async getAccessLogs(filters: {
    caseId?: string;
    userId?: string;
    eventType?: ConfidentialityEventType;
    wasAuthorized?: boolean;
    fromDate?: Date;
    toDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{ logs: ConfidentialityAccessLog[]; total: number }> {
    const mysql = getMySQL();
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.caseId) {
      conditions.push('cal.case_id = ?');
      params.push(filters.caseId);
    }
    if (filters.userId) {
      conditions.push('cal.user_id = ?');
      params.push(filters.userId);
    }
    if (filters.eventType) {
      conditions.push('cal.event_type = ?');
      params.push(filters.eventType);
    }
    if (filters.wasAuthorized !== undefined) {
      conditions.push('cal.was_authorized = ?');
      params.push(filters.wasAuthorized);
    }
    if (filters.fromDate) {
      conditions.push('cal.timestamp >= ?');
      params.push(filters.fromDate);
    }
    if (filters.toDate) {
      conditions.push('cal.timestamp <= ?');
      params.push(filters.toDate);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit || 50;
    const offset = filters.offset || 0;

    const countResult = await mysql.queryOne<{ total: number }>(
      `SELECT COUNT(*) as total FROM confidentiality_access_logs cal ${where}`,
      params
    );

    const logs = await mysql.query<ConfidentialityAccessLog>(
      `SELECT cal.*, u.name as user_name
       FROM confidentiality_access_logs cal
       LEFT JOIN users u ON cal.user_id = u.id
       ${where}
       ORDER BY cal.timestamp DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return { logs, total: countResult?.total || 0 };
  }

  async createBreachAlert(data: {
    caseId: string;
    triggeredByUserId: string;
    eventType: ConfidentialityEventType | string;
    severity: BreachSeverity;
    description: string;
    evidence?: Record<string, unknown>;
  }): Promise<BreachAlert> {
    const mysql = getMySQL();

    await mysql.execute(
      `INSERT INTO breach_alerts 
       (id, case_id, triggered_by_user_id, event_type, severity, description, evidence)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?)`,
      [
        data.caseId,
        data.triggeredByUserId,
        data.eventType,
        data.severity,
        data.description,
        data.evidence ? JSON.stringify(data.evidence) : null,
      ]
    );

    const alert = await mysql.queryOne<BreachAlert>(
      `SELECT * FROM breach_alerts 
       WHERE case_id = ? AND triggered_by_user_id = ? 
       ORDER BY created_at DESC LIMIT 1`,
      [data.caseId, data.triggeredByUserId]
    );

    if (!alert) {
      throw new Error('Failed to create breach alert');
    }

    console.log(`[Confidentiality] BREACH ALERT: ${data.severity} - ${data.description}`);
    return alert;
  }

  async getBreachAlerts(filters: {
    caseId?: string;
    severity?: BreachSeverity;
    status?: BreachStatus;
    limit?: number;
  }): Promise<BreachAlert[]> {
    const mysql = getMySQL();
    const conditions: string[] = [];
    const params: any[] = [];

    if (filters.caseId) {
      conditions.push('ba.case_id = ?');
      params.push(filters.caseId);
    }
    if (filters.severity) {
      conditions.push('ba.severity = ?');
      params.push(filters.severity);
    }
    if (filters.status) {
      conditions.push('ba.status = ?');
      params.push(filters.status);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit || 50;

    return mysql.query<BreachAlert>(
      `SELECT ba.*, u.name as triggered_by_name
       FROM breach_alerts ba
       LEFT JOIN users u ON ba.triggered_by_user_id = u.id
       ${where}
       ORDER BY ba.created_at DESC
       LIMIT ?`,
      [...params, limit]
    );
  }

  async updateBreachAlertStatus(
    alertId: string,
    status: BreachStatus,
    investigatedBy?: string,
    notes?: string
  ): Promise<void> {
    const mysql = getMySQL();
    const resolvedAt = status === 'resolved' || status === 'false_alarm' ? 'NOW()' : 'NULL';
    await mysql.execute(
      `UPDATE breach_alerts 
       SET status = ?, investigated_by = ?, investigation_notes = ?, resolved_at = ${resolvedAt}
       WHERE id = ?`,
      [status, investigatedBy || null, notes || null, alertId]
    );
  }

  maskIdentity(name: string): string {
    if (!name || name === 'Anonymous') return 'Anonymous';
    const parts = name.split(' ');
    return parts.map(part => {
      if (part.length <= 1) return '*';
      return part[0] + '*'.repeat(part.length - 1);
    }).join(' ');
  }

  maskEmail(email: string): string {
    if (!email) return '***@***.***';
    const [local, domain] = email.split('@');
    if (!domain) return '***@***.***';
    const maskedLocal = local.length > 2
      ? local[0] + '*'.repeat(local.length - 2) + local[local.length - 1]
      : '***';
    const domainParts = domain.split('.');
    const maskedDomain = domainParts.map(p =>
      p.length > 2 ? p[0] + '*'.repeat(p.length - 2) + p[p.length - 1] : '***'
    ).join('.');
    return `${maskedLocal}@${maskedDomain}`;
  }

  maskPhone(phone: string): string {
    if (!phone) return '***-***-****';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 4) return '****';
    return '*'.repeat(digits.length - 4) + digits.slice(-4);
  }

  maskDepartment(department: string): string {
    if (!department) return '[Redacted]';
    return '[Dept. Redacted]';
  }

  applyMasking(data: Record<string, any>, rules: CaseAccessRule, field: 'complainant' | 'respondent' | 'witness'): Record<string, any> {
    const masked = { ...data };

    const shouldMask =
      (field === 'complainant' && !rules.can_view_complainant_identity) ||
      (field === 'respondent' && !rules.can_view_respondent_identity) ||
      (field === 'witness' && !rules.can_view_witness_identity);

    if (shouldMask) {
      if (masked.name) masked.name = this.maskIdentity(masked.name);
      if (masked.email) masked.email = this.maskEmail(masked.email);
      if (masked.phone) masked.phone = this.maskPhone(masked.phone);
      if (masked.department) masked.department = this.maskDepartment(masked.department);
      if (masked.designation) masked.designation = '[Redacted]';
      if (masked.employee_id) masked.employee_id = '[Redacted]';
      if (masked.employeeId) masked.employeeId = '[Redacted]';
      masked._isMasked = true;
    }

    return masked;
  }
}

export const confidentialityRepository = new ConfidentialityRepository();
export default confidentialityRepository;
