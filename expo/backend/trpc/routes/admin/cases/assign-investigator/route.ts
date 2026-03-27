import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const assignInvestigatorProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
      investigatorId: z.string(),
      investigationDeadline: z.string().optional(),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();

    const safetyReport = await mysql.queryOne<any>(
      'SELECT * FROM safety_reports WHERE report_id = ? OR id = ?',
      [input.caseId, input.caseId]
    );

    if (!safetyReport) {
      throw new Error('Safety report not found');
    }

    const investigator = await mysql.queryOne<any>(
      'SELECT id, name, email FROM users WHERE id = ?',
      [input.investigatorId]
    );

    if (!investigator) {
      throw new Error('Investigator not found');
    }

    const investigationStartedAt = new Date();
    const investigationDeadline = input.investigationDeadline
      ? new Date(input.investigationDeadline)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await mysql.execute(
      `UPDATE safety_reports 
       SET assigned_investigator_id = ?, 
           investigation_started_at = ?, 
           investigation_deadline = ?,
           status = 'under_investigation',
           acknowledged_at = COALESCE(acknowledged_at, ?)
       WHERE id = ?`,
      [input.investigatorId, investigationStartedAt, investigationDeadline, investigationStartedAt, safetyReport.id]
    );

    await mysql.execute(
      `INSERT INTO safety_report_timeline (
        id, safety_report_id, event_type, event_date, performed_by_user_id, 
        description, metadata
      ) VALUES (UUID(), ?, ?, ?, ?, ?, ?)`,
      [
        safetyReport.id,
        'investigator_assigned',
        investigationStartedAt,
        ctx.user?.id || null,
        input.notes || `Investigator ${investigator.name} assigned to case`,
        JSON.stringify({
          investigator_id: investigator.id,
          investigator_name: investigator.name,
          deadline: investigationDeadline.toISOString(),
        }),
      ]
    );

    await mysql.execute(
      `INSERT INTO audit_logs (
        id, user_id, action_type, table_name, record_id, new_value, is_sensitive_data
      ) VALUES (UUID(), ?, ?, ?, ?, ?, TRUE)`,
      [
        ctx.user?.id || null,
        'investigator_assigned',
        'safety_reports',
        safetyReport.id,
        JSON.stringify({
          report_id: safetyReport.report_id,
          investigator_id: investigator.id,
          investigator_name: investigator.name,
          investigation_deadline: investigationDeadline.toISOString(),
        }),
      ]
    );

    return {
      success: true,
      message: `Investigator ${investigator.name} assigned successfully`,
      investigator: {
        id: investigator.id,
        name: investigator.name,
        email: investigator.email,
      },
      investigationStartedAt: investigationStartedAt.toISOString(),
      investigationDeadline: investigationDeadline.toISOString(),
    };
  });
