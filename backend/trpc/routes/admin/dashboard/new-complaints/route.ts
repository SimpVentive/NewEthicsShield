import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { db } from '../../../../../db/client';

export const getNewComplaintsProcedure = protectedProcedure.query(async () => {
  const newComplaints = await db.getNewComplaints();

  return {
    complaints: newComplaints.map((c) => ({
      id: c.id,
      complaintId: c.complaint_id,
      filingDate: c.filing_date.toISOString(),
      status: c.status,
      category: c.category,
      harassmentType: c.harassment_type,
      severity: c.severity,
      respondentName: c.respondent_name,
      isAnonymous: c.is_anonymous,
      trackingId: c.tracking_id,
      hoursSinceFiling: c.hours_since_filing,
      isUrgent: c.hours_since_filing > 24,
    })),
    total: newComplaints.length,
  };
});
