import { z } from 'zod';
import { publicProcedure, userProcedure } from '../../../create-context';

const sendMessageSchema = z.object({
  complaintId: z.string(),
  message: z.string(),
});

export const sendMessageProcedure = userProcedure
  .input(sendMessageSchema)
  .mutation(async ({ input }: { input: z.infer<typeof sendMessageSchema> }) => {
    console.log('Sending message:', input);

    const message = {
      id: Date.now().toString(),
      text: input.message,
      sender: 'user',
      timestamp: new Date().toISOString(),
    };

    return {
      success: true,
      message,
    };
  });
