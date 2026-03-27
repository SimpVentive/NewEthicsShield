import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const assignCommitteeProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
      committeeMemberIds: z.array(z.string()).min(3, 'At least 3 committee members required'),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      'SELECT * FROM complaints WHERE complaint_id = ? OR id = ?',
      [input.caseId, input.caseId]
    );

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    if (!['submitted', 'acknowledged'].includes(complaint.status)) {
      throw new Error('Can only assign committee to submitted or acknowledged complaints');
    }

    const existingInquiry = await mysql.queryOne<any>(
      'SELECT id FROM inquiries WHERE complaint_id = ?',
      [complaint.id]
    );

    if (existingInquiry) {
      throw new Error('Committee already assigned to this case');
    }

    const inquiryStartDate = new Date();
    const scheduledCompletionDate = new Date(complaint.filing_date);
    scheduledCompletionDate.setDate(scheduledCompletionDate.getDate() + 90);

    await mysql.execute(
      `INSERT INTO inquiries (
        id, complaint_id, inquiry_committee_members, inquiry_start_date, 
        scheduled_completion_date, extension_requested, extension_granted, 
        extension_days, aggrieved_statement_recorded, respondent_statement_recorded, 
        witnesses_examined
      ) VALUES (UUID(), ?, ?, ?, ?, FALSE, FALSE, 0, FALSE, FALSE, ?)`,
      [
        complaint.id,
        JSON.stringify(input.committeeMemberIds),
        inquiryStartDate,
        scheduledCompletionDate,
        JSON.stringify([]),
      ]
    );

    await mysql.execute(
      'UPDATE complaints SET status = ?, inquiry_start_date = ? WHERE id = ?',
      ['under_investigation', inquiryStartDate, complaint.id]
    );

    await mysql.execute(
      `INSERT INTO complaint_timeline (
        id, complaint_id, event_type, event_date, performed_by_user_id, 
        description, is_statutory_deadline, attachments
      ) VALUES (UUID(), ?, ?, ?, ?, ?, FALSE, ?)`,
      [
        complaint.id,
        'committee_assigned',
        inquiryStartDate,
        ctx.user?.id || null,
        input.notes || `Investigation committee assigned with ${input.committeeMemberIds.length} members`,
        JSON.stringify([]),
      ]
    );

    await mysql.execute(
      `INSERT INTO audit_logs (
        id, user_id, action_type, table_name, record_id, new_value, is_sensitive_data
      ) VALUES (UUID(), ?, ?, ?, ?, ?, TRUE)`,
      [
        ctx.user?.id || null,
        'committee_assigned',
        'inquiries',
        complaint.id,
        JSON.stringify({
          complaint_id: complaint.complaint_id,
          committee_member_ids: input.committeeMemberIds,
          inquiry_start_date: inquiryStartDate.toISOString(),
        }),
      ]
    );

    return {
      success: true,
      message: 'Committee assigned successfully',
      inquiryStartDate: inquiryStartDate.toISOString(),
      scheduledCompletionDate: scheduledCompletionDate.toISOString(),
      committeeMemberCount: input.committeeMemberIds.length,
    };
  });
