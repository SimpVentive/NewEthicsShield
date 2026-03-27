import { z } from 'zod';
import { publicProcedure } from '../../../create-context';

const updatePreferencesSchema = z.object({
  complaintId: z.string(),
  emailEnabled: z.boolean(),
  smsEnabled: z.boolean(),
});

export const updatePreferencesProcedure = publicProcedure
  .input(updatePreferencesSchema)
  .mutation(async ({ input }: { input: z.infer<typeof updatePreferencesSchema> }) => {
    console.log('Updating notification preferences:', input);

    return {
      success: true,
      message: 'Preferences updated successfully',
    };
  });
