import { z } from 'zod';
import { publicProcedure } from '../../../create-context';

const getComplaintSchema = z.object({ id: z.string() });

export const getComplaintProcedure = publicProcedure
  .input(getComplaintSchema)
  .query(async ({ input }: { input: z.infer<typeof getComplaintSchema> }) => {
    console.log('Fetching complaint:', input.id);

    const complaint = {
      id: input.id,
      date: '2025-10-15',
      type: 'Harassment/Discrimination',
      categoryId: 'harassment',
      subCategoryId: 'verbal-written',
      title: 'Workplace harassment incident',
      description: 'Detailed description of the incident that occurred in the workplace...',
      location: 'Office - 3rd Floor',
      status: 'investigating' as const,
      people: [
        { name: 'John Doe', role: 'Manager' },
        { name: 'Jane Smith', role: 'Supervisor' },
      ],
      evidence: [
        { id: '1', name: 'document1.pdf', size: '2.5 MB', url: '' },
        { id: '2', name: 'photo1.jpg', size: '1.2 MB', url: '' },
      ],
      createdAt: '2025-10-15T10:00:00Z',
      updatedAt: '2025-10-16T14:30:00Z',
      updates: [
        {
          id: '1',
          message: 'Complaint received and under review',
          timestamp: '2025-10-15T10:05:00Z',
        },
        {
          id: '2',
          message: 'Investigation started',
          timestamp: '2025-10-16T14:30:00Z',
        },
      ],
    };

    return complaint;
  });
