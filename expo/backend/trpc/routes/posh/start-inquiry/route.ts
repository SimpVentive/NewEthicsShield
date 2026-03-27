import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const startInquiryProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      committee_member_ids: z.array(z.string()).min(3, 'At least 3 committee members required'),
      started_by: z.string(),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    if (!['acknowledged', 'conciliation_requested'].includes(complaint.status)) {
      throw new Error('Complaint must be acknowledged before starting inquiry');
    }

    const existingInquiry = await db.getInquiry(complaint.id);
    if (existingInquiry) {
      throw new Error('Inquiry already exists for this complaint');
    }

    const inquiryStartDate = new Date();
    const scheduledCompletionDate = new Date(complaint.filing_date);
    scheduledCompletionDate.setDate(scheduledCompletionDate.getDate() + 90);

    const inquiry = await db.createInquiry({
      complaint_id: complaint.id,
      inquiry_committee_members: input.committee_member_ids,
      inquiry_start_date: inquiryStartDate,
      scheduled_completion_date: scheduledCompletionDate,
      extension_requested: false,
      extension_granted: false,
      extension_days: 0,
      aggrieved_statement_recorded: false,
      respondent_statement_recorded: false,
      witnesses_examined: [],
    });

    await db.updateComplaint(complaint.id, {
      status: 'under_inquiry',
      inquiry_start_date: inquiryStartDate,
    });

    await db.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'inquiry_started',
      event_date: inquiryStartDate,
      performed_by_user_id: input.started_by,
      description: input.notes || `Inquiry committee formed with ${input.committee_member_ids.length} members`,
      is_statutory_deadline: false,
      attachments: [],
    });

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'inquiry_started',
      table_name: 'inquiries',
      record_id: inquiry.id,
      new_value: {
        complaint_id: complaint.complaint_id,
        inquiry_start_date: inquiryStartDate.toISOString(),
        scheduled_completion_date: scheduledCompletionDate.toISOString(),
      },
      is_sensitive_data: true,
    });

    return {
      success: true,
      message: 'Inquiry started successfully',
      inquiry_id: inquiry.id,
      inquiry_start_date: inquiryStartDate.toISOString(),
      scheduled_completion_date: scheduledCompletionDate.toISOString(),
      days_to_complete: 90,
    };
  });
