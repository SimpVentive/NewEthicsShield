import { protectedProcedure, publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../db/mysql-client";
import { v4 as uuidv4 } from "uuid";

const escalationRoleSchema = z.enum([
  "ehs_head",
  "plant_head",
  "security",
  "hr_head",
  "legal",
  "ceo",
  "external_agency",
]);

export const createEscalationProcedure = publicProcedure
  .input(
    z.object({
      caseId: z.string(),
      caseType: z.enum(["complaint", "safety"]),
      severity: z.enum(["critical", "high"]),
      triggerReason: z.string(),
      autoTriggered: z.boolean().default(false),
      notifyRoles: z.array(escalationRoleSchema).default(["ehs_head", "plant_head", "security"]),
      emergencyServicesFlag: z.boolean().default(false),
      lockEvidence: z.boolean().default(true),
      slaHours: z.number().default(48),
      incidentLocation: z.string().optional(),
      riskDescription: z.string().optional(),
      immediateActionsTaken: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();
    const escalationId = uuidv4();
    const escalationRef = `ESC-${Date.now().toString(36).toUpperCase()}`;
    const slaDeadline = new Date(Date.now() + input.slaHours * 60 * 60 * 1000);

    console.log("[Emergency Escalation] Creating escalation:", {
      escalationId,
      caseId: input.caseId,
      severity: input.severity,
      autoTriggered: input.autoTriggered,
    });

    await mysql.execute(
      `CREATE TABLE IF NOT EXISTS emergency_escalations (
        id VARCHAR(36) PRIMARY KEY,
        escalation_ref VARCHAR(50) UNIQUE NOT NULL,
        case_id VARCHAR(255) NOT NULL,
        case_type ENUM('complaint', 'safety') NOT NULL,
        severity ENUM('critical', 'high') NOT NULL,
        trigger_reason TEXT NOT NULL,
        auto_triggered BOOLEAN DEFAULT FALSE,
        notify_roles JSON,
        emergency_services_flag BOOLEAN DEFAULT FALSE,
        lock_evidence BOOLEAN DEFAULT TRUE,
        sla_hours INT DEFAULT 48,
        sla_deadline DATETIME NOT NULL,
        status ENUM('triggered', 'acknowledged', 'in_progress', 'contained', 'resolved', 'closed') DEFAULT 'triggered',
        incident_location VARCHAR(500),
        risk_description TEXT,
        immediate_actions_taken TEXT,
        acknowledged_by VARCHAR(36),
        acknowledged_at DATETIME,
        resolved_by VARCHAR(36),
        resolved_at DATETIME,
        resolution_notes TEXT,
        created_by VARCHAR(36),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_case_id (case_id),
        INDEX idx_status (status),
        INDEX idx_severity (severity),
        INDEX idx_sla_deadline (sla_deadline)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      []
    );

    await mysql.execute(
      `CREATE TABLE IF NOT EXISTS escalation_notifications (
        id VARCHAR(36) PRIMARY KEY,
        escalation_id VARCHAR(36) NOT NULL,
        role VARCHAR(50) NOT NULL,
        user_id VARCHAR(36),
        user_name VARCHAR(255),
        notification_type ENUM('sms', 'email', 'push', 'in_app') DEFAULT 'in_app',
        status ENUM('pending', 'sent', 'delivered', 'read', 'failed') DEFAULT 'pending',
        sent_at DATETIME,
        read_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_escalation (escalation_id),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      []
    );

    await mysql.execute(
      `CREATE TABLE IF NOT EXISTS escalation_timeline (
        id VARCHAR(36) PRIMARY KEY,
        escalation_id VARCHAR(36) NOT NULL,
        event_type VARCHAR(100) NOT NULL,
        description TEXT,
        performed_by VARCHAR(36),
        performed_by_name VARCHAR(255),
        metadata JSON,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_escalation (escalation_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
      []
    );

    await mysql.execute(
      `INSERT INTO emergency_escalations (
        id, escalation_ref, case_id, case_type, severity,
        trigger_reason, auto_triggered, notify_roles,
        emergency_services_flag, lock_evidence,
        sla_hours, sla_deadline, status,
        incident_location, risk_description, immediate_actions_taken,
        created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'triggered', ?, ?, ?, ?)`,
      [
        escalationId,
        escalationRef,
        input.caseId,
        input.caseType,
        input.severity,
        input.triggerReason,
        input.autoTriggered,
        JSON.stringify(input.notifyRoles),
        input.emergencyServicesFlag,
        input.lockEvidence,
        input.slaHours,
        slaDeadline,
        input.incidentLocation || null,
        input.riskDescription || null,
        input.immediateActionsTaken || null,
        ctx.user?.id || null,
      ]
    );

    if (input.lockEvidence) {
      if (input.caseType === "safety") {
        await mysql.execute(
          `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked BOOLEAN DEFAULT FALSE`,
          []
        ).catch(() => {});
        await mysql.execute(
          `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked_at DATETIME`,
          []
        ).catch(() => {});
        await mysql.execute(
          `ALTER TABLE safety_reports ADD COLUMN IF NOT EXISTS evidence_locked_by VARCHAR(36)`,
          []
        ).catch(() => {});
        await mysql.execute(
          `UPDATE safety_reports SET evidence_locked = TRUE, evidence_locked_at = NOW(), evidence_locked_by = ? WHERE report_id = ? OR id = ?`,
          [ctx.user?.id || "system", input.caseId, input.caseId]
        ).catch((err: any) => {
          console.log("[Emergency Escalation] Could not lock safety evidence:", err.message);
        });
      } else {
        await mysql.execute(
          `ALTER TABLE complaints ADD COLUMN IF NOT EXISTS evidence_locked BOOLEAN DEFAULT FALSE`,
          []
        ).catch(() => {});
        await mysql.execute(
          `ALTER TABLE complaints ADD COLUMN IF NOT EXISTS evidence_locked_at DATETIME`,
          []
        ).catch(() => {});
        await mysql.execute(
          `ALTER TABLE complaints ADD COLUMN IF NOT EXISTS evidence_locked_by VARCHAR(36)`,
          []
        ).catch(() => {});
        await mysql.execute(
          `UPDATE complaints SET evidence_locked = TRUE, evidence_locked_at = NOW(), evidence_locked_by = ? WHERE complaint_id = ? OR id = ?`,
          [ctx.user?.id || "system", input.caseId, input.caseId]
        ).catch((err: any) => {
          console.log("[Emergency Escalation] Could not lock complaint evidence:", err.message);
        });
      }
      console.log("[Emergency Escalation] Evidence locked for case:", input.caseId);
    }

    for (const role of input.notifyRoles) {
      const notifId = uuidv4();

      const roleUser = await mysql.queryOne<any>(
        `SELECT id, name, email FROM users WHERE role = ? AND is_active = TRUE LIMIT 1`,
        [role]
      ).catch(() => null);

      await mysql.execute(
        `INSERT INTO escalation_notifications (id, escalation_id, role, user_id, user_name, notification_type, status)
         VALUES (?, ?, ?, ?, ?, 'in_app', 'sent')`,
        [notifId, escalationId, role, roleUser?.id || null, roleUser?.name || role]
      );
    }

    const timelineId = uuidv4();
    await mysql.execute(
      `INSERT INTO escalation_timeline (id, escalation_id, event_type, description, performed_by, performed_by_name, metadata)
       VALUES (?, ?, 'escalation_triggered', ?, ?, ?, ?)`,
      [
        timelineId,
        escalationId,
        input.autoTriggered
          ? `Auto-triggered emergency escalation: ${input.triggerReason}`
          : `Manual emergency escalation triggered: ${input.triggerReason}`,
        ctx.user?.id || "system",
        ctx.user?.name || "System",
        JSON.stringify({
          severity: input.severity,
          notifyRoles: input.notifyRoles,
          emergencyServicesFlag: input.emergencyServicesFlag,
          lockEvidence: input.lockEvidence,
          slaHours: input.slaHours,
        }),
      ]
    );

    if (input.caseType === "safety") {
      await mysql.execute(
        `INSERT INTO safety_report_timeline (id, safety_report_id, event_type, event_date, description)
         VALUES (UUID(), (SELECT id FROM safety_reports WHERE report_id = ? OR id = ? LIMIT 1), 'Emergency Escalation', NOW(), ?)`,
        [input.caseId, input.caseId, `Emergency escalation triggered: ${escalationRef}. SLA: ${input.slaHours}h response required.`]
      ).catch(() => {
        console.log("[Emergency Escalation] Could not add to safety timeline");
      });
    } else {
      await mysql.execute(
        `INSERT INTO complaint_timeline (id, complaint_id, event_type, event_date, description, days_elapsed_since_filing)
         VALUES (UUID(), (SELECT id FROM complaints WHERE complaint_id = ? OR id = ? LIMIT 1), 'Emergency Escalation', NOW(), ?, 0)`,
        [input.caseId, input.caseId, `Emergency escalation triggered: ${escalationRef}. SLA: ${input.slaHours}h response required.`]
      ).catch(() => {
        console.log("[Emergency Escalation] Could not add to complaint timeline");
      });
    }

    console.log("[Emergency Escalation] Escalation created successfully:", escalationRef);

    return {
      success: true,
      escalationId,
      escalationRef,
      slaDeadline: slaDeadline.toISOString(),
      message: `Emergency escalation ${escalationRef} triggered. ${input.notifyRoles.length} role(s) notified. SLA: ${input.slaHours}h.`,
    };
  });

export const listEscalationsProcedure = protectedProcedure
  .input(
    z.object({
      status: z.enum(["triggered", "acknowledged", "in_progress", "contained", "resolved", "closed", "all"]).optional().default("all"),
      severity: z.enum(["critical", "high", "all"]).optional().default("all"),
      page: z.number().default(1),
      limit: z.number().default(50),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    const offset = (input.page - 1) * input.limit;

    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    if (input.status !== "all") {
      whereClause += " AND e.status = ?";
      params.push(input.status);
    }
    if (input.severity !== "all") {
      whereClause += " AND e.severity = ?";
      params.push(input.severity);
    }

    const countResult = await mysql.queryOne<{ total: number }>(
      `SELECT COUNT(*) as total FROM emergency_escalations e ${whereClause}`,
      params
    );

    const escalations = await mysql.query<any>(
      `SELECT 
        e.*,
        (SELECT COUNT(*) FROM escalation_notifications n WHERE n.escalation_id = e.id AND n.status = 'read') as notifications_read,
        (SELECT COUNT(*) FROM escalation_notifications n WHERE n.escalation_id = e.id) as notifications_total,
        TIMESTAMPDIFF(HOUR, e.created_at, NOW()) as hours_elapsed,
        TIMESTAMPDIFF(HOUR, NOW(), e.sla_deadline) as hours_remaining
      FROM emergency_escalations e
      ${whereClause}
      ORDER BY 
        FIELD(e.status, 'triggered', 'acknowledged', 'in_progress', 'contained', 'resolved', 'closed'),
        e.severity DESC,
        e.created_at DESC
      LIMIT ? OFFSET ?`,
      [...params, input.limit, offset]
    );

    const activeCount = await mysql.queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM emergency_escalations WHERE status IN ('triggered', 'acknowledged', 'in_progress')`,
      []
    );

    const breachedSLACount = await mysql.queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM emergency_escalations WHERE sla_deadline < NOW() AND status NOT IN ('resolved', 'closed')`,
      []
    );

    return {
      escalations: escalations.map((e: any) => ({
        id: e.id,
        escalationRef: e.escalation_ref,
        caseId: e.case_id,
        caseType: e.case_type,
        severity: e.severity,
        triggerReason: e.trigger_reason,
        autoTriggered: e.auto_triggered,
        notifyRoles: typeof e.notify_roles === "string" ? JSON.parse(e.notify_roles) : e.notify_roles || [],
        emergencyServicesFlag: e.emergency_services_flag,
        lockEvidence: e.lock_evidence,
        slaHours: e.sla_hours,
        slaDeadline: e.sla_deadline,
        status: e.status,
        incidentLocation: e.incident_location,
        riskDescription: e.risk_description,
        immediateActionsTaken: e.immediate_actions_taken,
        acknowledgedBy: e.acknowledged_by,
        acknowledgedAt: e.acknowledged_at,
        resolvedBy: e.resolved_by,
        resolvedAt: e.resolved_at,
        resolutionNotes: e.resolution_notes,
        createdAt: e.created_at,
        hoursElapsed: e.hours_elapsed,
        hoursRemaining: e.hours_remaining,
        slaBreach: e.hours_remaining !== null && e.hours_remaining < 0,
        notificationsRead: e.notifications_read,
        notificationsTotal: e.notifications_total,
      })),
      summary: {
        total: countResult?.total || 0,
        active: activeCount?.count || 0,
        breachedSLA: breachedSLACount?.count || 0,
      },
    };
  });

export const getEscalationDetailsProcedure = protectedProcedure
  .input(z.object({ escalationId: z.string() }))
  .query(async ({ input }) => {
    const mysql = getMySQL();

    const escalation = await mysql.queryOne<any>(
      `SELECT e.*,
        TIMESTAMPDIFF(HOUR, e.created_at, NOW()) as hours_elapsed,
        TIMESTAMPDIFF(HOUR, NOW(), e.sla_deadline) as hours_remaining
      FROM emergency_escalations e WHERE e.id = ?`,
      [input.escalationId]
    );

    if (!escalation) {
      throw new Error("Escalation not found");
    }

    const notifications = await mysql.query<any>(
      `SELECT * FROM escalation_notifications WHERE escalation_id = ? ORDER BY created_at DESC`,
      [input.escalationId]
    );

    const timeline = await mysql.query<any>(
      `SELECT * FROM escalation_timeline WHERE escalation_id = ? ORDER BY created_at DESC`,
      [input.escalationId]
    );

    return {
      escalation: {
        id: escalation.id,
        escalationRef: escalation.escalation_ref,
        caseId: escalation.case_id,
        caseType: escalation.case_type,
        severity: escalation.severity,
        triggerReason: escalation.trigger_reason,
        autoTriggered: escalation.auto_triggered,
        notifyRoles: typeof escalation.notify_roles === "string" ? JSON.parse(escalation.notify_roles) : escalation.notify_roles || [],
        emergencyServicesFlag: escalation.emergency_services_flag,
        lockEvidence: escalation.lock_evidence,
        slaHours: escalation.sla_hours,
        slaDeadline: escalation.sla_deadline,
        status: escalation.status,
        incidentLocation: escalation.incident_location,
        riskDescription: escalation.risk_description,
        immediateActionsTaken: escalation.immediate_actions_taken,
        hoursElapsed: escalation.hours_elapsed,
        hoursRemaining: escalation.hours_remaining,
        slaBreach: escalation.hours_remaining !== null && escalation.hours_remaining < 0,
        createdAt: escalation.created_at,
      },
      notifications: notifications.map((n: any) => ({
        id: n.id,
        role: n.role,
        userId: n.user_id,
        userName: n.user_name,
        type: n.notification_type,
        status: n.status,
        sentAt: n.sent_at,
        readAt: n.read_at,
      })),
      timeline: timeline.map((t: any) => ({
        id: t.id,
        eventType: t.event_type,
        description: t.description,
        performedBy: t.performed_by_name || t.performed_by,
        metadata: typeof t.metadata === "string" ? JSON.parse(t.metadata) : t.metadata,
        createdAt: t.created_at,
      })),
    };
  });

export const updateEscalationStatusProcedure = protectedProcedure
  .input(
    z.object({
      escalationId: z.string(),
      status: z.enum(["acknowledged", "in_progress", "contained", "resolved", "closed"]),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();

    const escalation = await mysql.queryOne<any>(
      `SELECT * FROM emergency_escalations WHERE id = ?`,
      [input.escalationId]
    );

    if (!escalation) {
      throw new Error("Escalation not found");
    }

    const updateFields: string[] = ["status = ?"];
    const updateParams: any[] = [input.status];

    if (input.status === "acknowledged") {
      updateFields.push("acknowledged_by = ?", "acknowledged_at = NOW()");
      updateParams.push(ctx.user?.id || null);
    }

    if (input.status === "resolved" || input.status === "closed") {
      updateFields.push("resolved_by = ?", "resolved_at = NOW()");
      updateParams.push(ctx.user?.id || null);
      if (input.notes) {
        updateFields.push("resolution_notes = ?");
        updateParams.push(input.notes);
      }
    }

    updateParams.push(input.escalationId);

    await mysql.execute(
      `UPDATE emergency_escalations SET ${updateFields.join(", ")} WHERE id = ?`,
      updateParams
    );

    const timelineId = uuidv4();
    const eventDescriptions: Record<string, string> = {
      acknowledged: "Escalation acknowledged",
      in_progress: "Response team is actively working on the incident",
      contained: "Immediate risk has been contained",
      resolved: "Escalation resolved",
      closed: "Escalation closed",
    };

    await mysql.execute(
      `INSERT INTO escalation_timeline (id, escalation_id, event_type, description, performed_by, performed_by_name)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        timelineId,
        input.escalationId,
        `status_${input.status}`,
        `${eventDescriptions[input.status]}${input.notes ? `: ${input.notes}` : ""}`,
        ctx.user?.id || null,
        ctx.user?.name || "Admin",
      ]
    );

    console.log("[Emergency Escalation] Status updated:", input.escalationId, "->", input.status);

    return {
      success: true,
      message: `Escalation status updated to ${input.status}`,
    };
  });

export const getActiveEscalationCountProcedure = publicProcedure.query(async () => {
  const mysql = getMySQL();

  const result = await mysql.queryOne<{ active: number; breached: number; critical: number }>(
    `SELECT 
      COUNT(*) as active,
      SUM(CASE WHEN sla_deadline < NOW() THEN 1 ELSE 0 END) as breached,
      SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) as critical
    FROM emergency_escalations 
    WHERE status IN ('triggered', 'acknowledged', 'in_progress')`
  ).catch(() => null);

  return {
    active: result?.active || 0,
    breached: result?.breached || 0,
    critical: result?.critical || 0,
  };
});
