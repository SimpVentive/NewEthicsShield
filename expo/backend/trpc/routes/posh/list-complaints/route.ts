import { publicProcedure } from '../../../create-context';
import { z } from 'zod';
import { db } from '../../../../db/client';

export const listComplaintsProcedure = publicProcedure
  .input(
    z.object({
      organization_id: z.string().optional(),
      status: z.string().optional(),
      severity: z.string().optional(),
      from_date: z.string().optional(),
      to_date: z.string().optional(),
      limit: z.number().optional().default(50),
      offset: z.number().optional().default(0),
    })
  )
  .query(async ({ input }) => {
    const { complaints, total } = await db.listComplaints({
      organization_id: input.organization_id,
      status: input.status,
      severity: input.severity,
      from_date: input.from_date ? new Date(input.from_date) : undefined,
      to_date: input.to_date ? new Date(input.to_date) : undefined,
      limit: input.limit,
      offset: input.offset,
    });

    return {
      complaints: complaints.map(c => ({
        id: c.id,
        complaint_id: c.complaint_id,
        filing_date: c.filing_date.toISOString(),
        status: c.status,
        severity: c.severity,
        harassment_type: c.harassment_type,
        respondent_name: c.respondent_name,
        is_anonymous: c.is_anonymous,
        tracking_id: c.tracking_id,
        days_since_filing: Math.floor(
          (new Date().getTime() - c.filing_date.getTime()) / (1000 * 60 * 60 * 24)
        ),
      })),
      total,
      limit: input.limit,
      offset: input.offset,
    };
  });
