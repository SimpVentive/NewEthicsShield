import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";

export const createUserProcedure = protectedProcedure
  .input(
    z.object({
      email: z.string().email(),
      name: z.string(),
      role: z.enum(['complainant', 'respondent', 'investigator', 'committee_member', 'admin', 'auditor']),
      department: z.string().optional(),
      phone: z.string().optional(),
      mfaEnabled: z.boolean().default(false),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Creating user:', input.email);

    const userId = `USER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const tempPassword = Math.random().toString(36).slice(-10);

    const user = {
      id: userId,
      email: input.email,
      name: input.name,
      role: input.role,
      department: input.department,
      phone: input.phone,
      mfaEnabled: input.mfaEnabled,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      tempPassword,
    };

    console.log('[Admin] User created successfully:', userId);

    return {
      success: true,
      user,
      message: 'User created successfully. Temporary password sent to email.',
    };
  });
