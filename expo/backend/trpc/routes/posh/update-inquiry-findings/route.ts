import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const updateInquiryFindingsProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      findings: z.enum(['substantiated', 'not_substantiated', 'partially_substantiated']),
      recommendations: z.string(),
      recommended_action: z.string(),
      inquiry_report_file_id: z.string().optional(),
      updated_by: z.string(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    const inquiry = await db.getInquiry(complaint.id);

    if (!inquiry) {
      throw new Error('No inquiry found for this complaint');
    }

    if (!inquiry.aggrieved_statement_recorded || !inquiry.respondent_statement_recorded) {
      console.warn('Warning: Statements from both parties should be recorded before submitting findings');
    }

    const reportSubmissionDate = new Date();

    await db.updateInquiry(complaint.id, {
      findings: input.findings,
      recommendations: input.recommendations,
      recommended_action: input.recommended_action,
      inquiry_report_submitted_date: reportSubmissionDate,
      inquiry_report_file_id: input.inquiry_report_file_id,
    });

    await db.updateComplaint(complaint.id, {
      status: 'inquiry_completed',
      inquiry_end_date: reportSubmissionDate,
    });

    await db.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'inquiry_completed',
      event_date: reportSubmissionDate,
      performed_by_user_id: input.updated_by,
      description: `Inquiry completed with finding: ${input.findings}`,
      is_statutory_deadline: true,
      attachments: input.inquiry_report_file_id ? [{ file_id: input.inquiry_report_file_id }] : [],
    });

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'inquiry_findings_submitted',
      table_name: 'inquiries',
      record_id: inquiry.id,
      new_value: {
        findings: input.findings,
        report_submitted_date: reportSubmissionDate.toISOString(),
      },
      is_sensitive_data: true,
    });

    const daysSinceFiling = Math.floor(
      (reportSubmissionDate.getTime() - complaint.filing_date.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      success: true,
      message: 'Inquiry findings submitted successfully',
      findings: input.findings,
      report_submission_date: reportSubmissionDate.toISOString(),
      days_since_filing: daysSinceFiling,
      is_within_sla: daysSinceFiling <= 90,
    };
  });
