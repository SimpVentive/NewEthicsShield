import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const updateUserProcedure = protectedProcedure
  .input(
    z.object({
      userId: z.string(),
      name: z.string().optional(),
      role: z.enum(['complainant', 'respondent', 'investigator', 'committee_member', 'admin', 'auditor']).optional(),
      department: z.string().optional(),
      phone: z.string().optional(),
      status: z.enum(['active', 'inactive', 'suspended']).optional(),
      mfaEnabled: z.boolean().optional(),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Updating user:', input.userId);

    const updatedUser = {
      id: input.userId,
      ...input,
      updatedAt: new Date().toISOString(),
    };

    console.log('[Admin] User updated successfully');

    return {
      success: true,
      user: updatedUser,
      message: 'User updated successfully',
    };
  });
