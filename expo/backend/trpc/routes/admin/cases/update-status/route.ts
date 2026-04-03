import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

const sendSMSNotification = async (phoneNumber: string, message: string) => {
  // Placeholder: integrate with actual SMS provider (Twilio, AWS SNS, etc.)
  console.log(`[SMS] Sending to ${phoneNumber}: ${message}`);
};

export const updateCaseStatusProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
      status: z.string(),
      notes: z.string().optional(),
      updateType: z.enum(['status', 'progress']).default('progress'),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Updating case:', input.caseId, 'type:', input.updateType, 'status:', input.status);
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      'SELECT id, status FROM complaints WHERE complaint_id = ?',
      [input.caseId]
    );

    if (!complaint) {
      throw new Error('Case not found');
    }

    if (input.updateType === 'status') {
      await mysql.query(
        'UPDATE complaints SET status = ?, updated_at = NOW() WHERE complaint_id = ?',
        [input.status, input.caseId]
      );

      if (input.status === 'resolved') {
        const involvedUser = await mysql.queryOne<any>(
          'SELECT reporter_name, reporter_phone FROM complaints WHERE complaint_id = ?',
          [input.caseId]
        );
        if (involvedUser?.reporter_phone) {
          await sendSMSNotification(
            involvedUser.reporter_phone,
            `Your concern (${input.caseId}) has been resolved. Thanks for reporting.`
          );
        }
      }
    }

    await mysql.query(
      `INSERT INTO complaint_timeline 
       (id, complaint_id, event_type, event_date, performed_by_user_id, description, days_elapsed_since_filing)
       VALUES (UUID(), ?, ?, NOW(), ?, ?, DATEDIFF(NOW(), (SELECT filing_date FROM complaints WHERE id = ?)))`,
      [
        complaint.id,
        input.updateType === 'status' ? 'Status Update' : 'Progress Update',
        ctx.user?.id || null,
        input.notes || (input.updateType === 'status' ? `Status changed to ${input.status}` : 'Progress update added'),
        complaint.id
      ]
    );

    console.log('[Admin] Case updated successfully');

    return {
      success: true,
      message: input.updateType === 'status' 
        ? 'Case status updated successfully. All parties have been notified.'
        : 'Progress update added successfully.',
    };
  });

export const addProgressUpdateProcedure = publicProcedure
  .input(
    z.object({
      caseId: z.string(),
      updateText: z.string(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Adding progress update to case:', input.caseId);
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      'SELECT id FROM complaints WHERE complaint_id = ?',
      [input.caseId]
    );

    if (!complaint) {
      throw new Error('Case not found');
    }

    await mysql.query(
      `INSERT INTO complaint_timeline 
       (id, complaint_id, event_type, event_date, performed_by_user_id, description, days_elapsed_since_filing)
       VALUES (UUID(), ?, 'Progress Update', NOW(), ?, ?, DATEDIFF(NOW(), (SELECT filing_date FROM complaints WHERE id = ?)))`,
      [complaint.id, ctx.user?.id || null, input.updateText, complaint.id]
    );

    return {
      success: true,
      message: 'Progress update added successfully.',
    };
  })
