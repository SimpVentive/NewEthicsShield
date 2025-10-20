import { publicProcedure } from '../../../create-context';

export const listComplaintsProcedure = publicProcedure.query(async () => {
  console.log('Fetching complaints list');

  const complaints = [
    {
      id: '1',
      date: '2025-10-15',
      type: 'Harassment/Discrimination',
      evidence: '2 files',
      status: 'investigating' as const,
      categoryId: 'harassment',
      subCategoryId: 'verbal-written',
      title: 'Workplace harassment incident',
      description: 'Details about the incident...',
      createdAt: '2025-10-15T10:00:00Z',
      updatedAt: '2025-10-16T14:30:00Z',
    },
    {
      id: '2',
      date: '2025-10-10',
      type: 'Safety Violations',
      evidence: '1 file',
      status: 'pending' as const,
      categoryId: 'safety',
      subCategoryId: 'unsafe-conditions',
      title: 'Unsafe working conditions',
      description: 'Safety hazard in warehouse area...',
      createdAt: '2025-10-10T08:00:00Z',
      updatedAt: '2025-10-10T08:00:00Z',
    },
  ];

  return complaints;
});
