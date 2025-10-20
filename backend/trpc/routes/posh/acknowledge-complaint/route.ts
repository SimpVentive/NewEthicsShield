import { protectedProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const acknowledgeComplaintProcedure = protectedProcedure
  .input(
    z.object({
      complaint_id: z.string(),
      acknowledged_by: z.string(),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const complaint = await db.getComplaintByComplaintId(input.complaint_id);

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    if (complaint.status !== 'submitted') {
      throw new Error('Complaint has already been acknowledged');
    }

    const daysSinceFiling = Math.floor(
      (new Date().getTime() - complaint.filing_date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceFiling > 7) {
      console.warn(`Warning: Acknowledgment is late. Filed ${daysSinceFiling} days ago.`);
    }

    const acknowledgmentDate = new Date();

    await db.updateComplaint(complaint.id, {
      status: 'acknowledged',
      acknowledgment_date: acknowledgmentDate,
    });

    await db.addComplaintTimeline({
      complaint_id: complaint.id,
      event_type: 'complaint_acknowledged',
      event_date: acknowledgmentDate,
      performed_by_user_id: input.acknowledged_by,
      days_elapsed_since_filing: daysSinceFiling,
      description: input.notes || 'Complaint acknowledged by ICC',
      is_statutory_deadline: true,
      attachments: [],
    });

    await db.addAuditLog({
      user_id: ctx.user?.id,
      action_type: 'complaint_acknowledged',
      table_name: 'complaints',
      record_id: complaint.id,
      old_value: { status: 'submitted' },
      new_value: { status: 'acknowledged', acknowledgment_date: acknowledgmentDate.toISOString() },
      is_sensitive_data: true,
    });

    return {
      success: true,
      message: 'Complaint acknowledged successfully',
      acknowledgment_date: acknowledgmentDate.toISOString(),
      days_since_filing: daysSinceFiling,
      is_within_sla: daysSinceFiling <= 7,
    };
  });
