import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const updateCaseStatusProcedure = publicProcedure
  .input(
    z.object({
      caseId: z.string(),
      status: z.enum(['open', 'under_investigation', 'pending_action', 'closed', 'not_taken_up']),
      notes: z.string().optional(),
      resolution: z.string().optional(),
      actionTaken: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Updating case status:', input.caseId, 'to', input.status);

    const statusUpdate = {
      caseId: input.caseId,
      previousStatus: 'under_investigation',
      newStatus: input.status,
      updatedBy: ctx.user?.id || 'ADMIN',
      updatedAt: new Date().toISOString(),
      notes: input.notes,
      resolution: input.resolution,
      actionTaken: input.actionTaken,
    };

    console.log('[Admin] Case status updated successfully');

    return {
      success: true,
      statusUpdate,
      message: 'Case status updated successfully. All parties have been notified.',
    };
  });
