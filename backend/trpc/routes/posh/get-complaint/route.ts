import { publicProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const getComplaintProcedure = publicProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      tracking_id: z.string().optional(),
    })
  )
  .query(async ({ input }) => {
    let complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint && input.tracking_id) {
      const { complaints } = await db.listComplaints({});
      complaint = complaints.find(c => c.tracking_id === input.tracking_id) || null;
    }

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    if (complaint.is_anonymous && !input.tracking_id) {
      throw new Error('Tracking ID required for anonymous complaints');
    }

    const timeline = await db.getComplaintTimeline(complaint.id);
    const inquiry = await db.getInquiry(complaint.id);
    const actions = await db.getActionsTaken(complaint.id);

    await db.addAuditLog({
      action_type: 'complaint_viewed',
      table_name: 'complaints',
      record_id: complaint.id,
      new_value: { complaint_id: complaint.complaint_id },
      is_sensitive_data: true,
    });

    return {
      complaint: {
        ...complaint,
        filing_date: complaint.filing_date.toISOString(),
        incident_date: complaint.incident_date.toISOString(),
        acknowledgment_date: complaint.acknowledgment_date?.toISOString(),
        inquiry_start_date: complaint.inquiry_start_date?.toISOString(),
        inquiry_end_date: complaint.inquiry_end_date?.toISOString(),
      },
      timeline: timeline.map(t => ({
        ...t,
        event_date: t.event_date.toISOString(),
      })),
      inquiry: inquiry ? {
        ...inquiry,
        inquiry_start_date: inquiry.inquiry_start_date.toISOString(),
        scheduled_completion_date: inquiry.scheduled_completion_date.toISOString(),
        inquiry_report_submitted_date: inquiry.inquiry_report_submitted_date?.toISOString(),
      } : null,
      actions: actions.map((a: any) => ({
        ...a,
        action_recommended_date: a.action_recommended_date.toISOString(),
        action_implementation_date: a.action_implementation_date?.toISOString(),
      })),
    };
  });
