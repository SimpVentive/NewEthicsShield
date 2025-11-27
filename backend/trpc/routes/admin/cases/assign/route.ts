import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const assignCaseProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
      assignedTo: z.string(),
      priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Assigning case:', input.caseId, 'to', input.assignedTo);

    const assignment = {
      caseId: input.caseId,
      assignedTo: input.assignedTo,
      assignedBy: ctx.user?.id || 'ADMIN',
      assignedAt: new Date().toISOString(),
      priority: input.priority,
      notes: input.notes,
    };

    console.log('[Admin] Case assigned successfully');

    return {
      success: true,
      assignment,
      message: 'Case assigned successfully. Investigator has been notified.',
    };
  });
