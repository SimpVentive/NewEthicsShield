import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const takeActionProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      action_category: z.enum(['against_respondent', 'against_employer', 'against_complainant_if_false']),
      action_type: z.enum([
        'written_apology',
        'warning',
        'reprimand',
        'withhold_promotion',
        'withhold_increment',
        'terminate_service',
        'undergoing_counseling',
        'community_service',
        'deduction_from_salary',
      ]),
      approved_by: z.string(),
      implementation_details: z.string().optional(),
      implementation_proof_file_id: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    if (complaint.status !== 'inquiry_completed') {
      throw new Error('Actions can only be taken after inquiry is completed');
    }

    const inquiry = await db.getInquiry(complaint.id);

    if (!inquiry?.findings) {
      throw new Error('Inquiry findings must be recorded before taking action');
    }

    if (inquiry.findings === 'not_substantiated' && input.action_category === 'against_respondent') {
      throw new Error('Cannot take action against respondent when findings are not substantiated');
    }

    const actionRecommendedDate = inquiry.inquiry_report_submitted_date || new Date();
    const actionImplementationDate = new Date();

    const action = await db.addActionTaken({
      complaint_id: complaint.id,
      action_category: input.action_category,
      action_type: input.action_type,
      action_recommended_date: actionRecommendedDate,
      action_approved_by: input.approved_by,
      action_implementation_date: actionImplementationDate,
      implementation_proof_file_id: input.implementation_proof_file_id,
      is_implemented: true,
      appeal_filed: false,
    });

    await db.updateComplaint(complaint.id, {
      status: 'action_taken',
    });

    await db.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'action_taken',
      event_date: actionImplementationDate,
      performed_by_user_id: input.approved_by,
      description: input.implementation_details || `Action taken: ${input.action_type}`,
      is_statutory_deadline: true,
      attachments: input.implementation_proof_file_id ? [{ file_id: input.implementation_proof_file_id }] : [],
    });

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'action_implemented',
      table_name: 'actions_taken',
      record_id: action.id,
      new_value: {
        complaint_id: complaint.complaint_id,
        action_type: input.action_type,
        action_category: input.action_category,
      },
      is_sensitive_data: true,
    });

    const daysSinceRecommendation = Math.floor(
      (actionImplementationDate.getTime() - actionRecommendedDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      success: true,
      message: 'Action implemented successfully',
      action_id: action.id,
      action_type: input.action_type,
      implementation_date: actionImplementationDate.toISOString(),
      days_since_recommendation: daysSinceRecommendation,
      is_within_sla: daysSinceRecommendation <= 60,
    };
  });
