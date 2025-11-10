import { z } from 'zod';
import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

const createComplaintSchema = z.object({
  userId: z.string().optional(),
  reportType: z.enum(['complaint', 'safety']).optional(),
  categoryId: z.string(),
  categoryName: z.string().optional(),
  subCategoryId: z.string(),
  title: z.string(),
  description: z.string(),
  location: z.string().optional(),
  date: z.string().optional(),
  time: z.string().optional(),
  severity: z.enum(['low', 'medium', 'high']).nullable().optional(),
  personInvolved: z.string().optional(),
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
      size: z.number().int().optional(),
      type: z.string().optional(),
      url: z.string(),
    })
  ).optional(),
});

export const createComplaintProcedure = publicProcedure
  .input(createComplaintSchema)
  .mutation(async ({ input }: { input: z.infer<typeof createComplaintSchema> }) => {
    console.log('[Create Report] Received report data:', {
      reportType: input.reportType || 'complaint',
      title: input.title,
      isAnonymous: input.isAnonymous,
      userName: input.userName,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      severity: input.severity,
      people: input.people.length,
      evidence: input.evidence?.length || 0,
    });

    const reportType = input.reportType || 'complaint';
    const complaintId = `${reportType === 'safety' ? 'SAFE' : 'COMP'}-${Date.now()}`;
    const trackingId = `TRACK-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    try {
      const mysql = getMySQL();
      
      if (reportType === 'safety') {
        const categoriesJson = JSON.stringify(
          input.categoryId.split(',').map((id, index) => ({
            id: id.trim(),
            name: input.categoryName?.split(', ')[index] || 'Unknown'
          }))
        );
        
        const evidenceJson = input.evidence && input.evidence.length > 0
          ? JSON.stringify(input.evidence)
          : null;
        
        const peopleJson = input.people && input.people.length > 0
          ? JSON.stringify(input.people)
          : null;

        await mysql.execute(
          `INSERT INTO safety_reports (
            report_id, tracking_id, organization_id,
            user_id, reporter_name, is_anonymous,
            title, description, location,
            incident_date, incident_time,
            categories, severity,
            person_involved, people_involved,
            evidence_files, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            complaintId,
            trackingId,
            '00000000-0000-0000-0000-000000000001',
            input.userId || null,
            input.userName || 'Anonymous',
            input.isAnonymous,
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            input.time || null,
            categoriesJson,
            input.severity || 'low',
            input.personInvolved || null,
            peopleJson,
            evidenceJson,
            'pending'
          ]
        );

        console.log('[Create Report] Safety report persisted to database:', complaintId);
      } else {

        const categoriesJson = JSON.stringify(
          input.categoryId.split(',').map((id, index) => ({
            id: id.trim(),
            name: input.categoryName?.split(', ')[index] || 'Unknown'
          }))
        );
        
        const evidenceJson = input.evidence && input.evidence.length > 0
          ? JSON.stringify(input.evidence)
          : null;
        
        const peopleJson = input.people && input.people.length > 0
          ? JSON.stringify(input.people)
          : null;
        console.log('[Create Report] POSH complaint prepared data:', 
            complaintId,
            trackingId,
            '00000000-0000-0000-0000-000000000001',
            input.userName || 'Anonymous',
            input.isAnonymous,
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            categoriesJson,
            peopleJson,
            evidenceJson,
            'pending'
          );

        await mysql.execute(
          `INSERT INTO complaints (
            complaint_id, tracking_id, organization_id,
            user_id, reporter_name, is_anonymous,
            title, description, incident_location,
            incident_date, 
            categories,
            people_involved,
            evidence_files, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            complaintId,
            trackingId,
            '00000000-0000-0000-0000-000000000001',
            input.userId || null,
            input.userName || 'Anonymous',
            input.isAnonymous,
            input.title,
            input.description,
            input.location || '',
            input.date || new Date().toISOString().split('T')[0],
            categoriesJson,
            peopleJson,
            evidenceJson,
            'submitted'
          ]
        );

        console.log('[Create Report] POSH complaint report persisted to database:', complaintId);
      }

      return {
        success: true,
        complaintId: complaintId,
        trackingId: trackingId,
        message: `${reportType === 'safety' ? 'Safety report' : 'Complaint'} submitted successfully`,
      };
    } catch (error) {
      console.error('[Create Report] Database error:', error);
      throw new Error('Failed to submit report. Please try again.');
    }
  });
