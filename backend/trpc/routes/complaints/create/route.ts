import { z } from 'zod';
import { publicProcedure } from '../../../create-context';

const createComplaintSchema = z.object({
  categoryId: z.string(),
  subCategoryId: z.string(),
  title: z.string(),
  description: z.string(),
  location: z.string().optional(),
  date: z.string().optional(),
  people: z.array(
    z.object({
      name: z.string(),
      role: z.string(),
    })
  ),
  evidence: z.array(
    z.object({
      name: z.string(),
      size: z.string(),
      url: z.string(),
    })
  ).optional(),
});

export const createComplaintProcedure = publicProcedure
  .input(createComplaintSchema)
  .mutation(async ({ input }: { input: z.infer<typeof createComplaintSchema> }) => {
    console.log('Creating complaint:', input);

    const complaint = {
      id: Date.now().toString(),
      ...input,
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('Complaint created:', complaint);

    return {
      success: true,
      complaintId: complaint.id,
      message: 'Complaint submitted successfully',
    };
  });
