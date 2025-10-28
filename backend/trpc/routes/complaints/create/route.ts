import { z } from 'zod';
import { publicProcedure } from '../../../create-context';

const createComplaintSchema = z.object({
  categoryId: z.string(),
  subCategoryId: z.string(),
  title: z.string(),
  description: z.string(),
  location: z.string().optional(),
  date: z.string().optional(),
  isAnonymous: z.boolean(),
  userName: z.string().optional(),
  people: z.array(
    z.object({
      name: z.string(),
      role: z.string(),
      department: z.string().optional(),
      location: z.string().optional(),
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
    console.log('[Create Complaint] Received complaint data:', {
      title: input.title,
      isAnonymous: input.isAnonymous,
      userName: input.userName,
      categoryId: input.categoryId,
      people: input.people.length,
      evidence: input.evidence?.length || 0,
    });

    const complaintId = `COMP-${Date.now()}`;
    const trackingId = `TRACK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    const complaint = {
      id: Date.now().toString(),
      complaintId,
      trackingId,
      categoryId: input.categoryId,
      subCategoryId: input.subCategoryId,
      title: input.title,
      description: input.description,
      location: input.location || '',
      date: input.date || new Date().toISOString(),
      isAnonymous: input.isAnonymous,
      userName: input.userName || 'Anonymous',
      people: input.people,
      evidence: input.evidence || [],
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log('[Create Complaint] Complaint created successfully:', {
      complaintId: complaint.complaintId,
      trackingId: complaint.trackingId,
      isAnonymous: complaint.isAnonymous,
    });

    return {
      success: true,
      complaintId: complaint.complaintId,
      trackingId: complaint.trackingId,
      message: 'Complaint submitted successfully',
    };
  });
