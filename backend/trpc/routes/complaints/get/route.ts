import { z } from 'zod';
import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

const getComplaintSchema = z.object({ id: z.string() });

export const getComplaintProcedure = publicProcedure
  .input(getComplaintSchema)
  .query(async ({ input }: { input: z.infer<typeof getComplaintSchema> }) => {
    console.log('[Get Complaint] Fetching complaint:', input.id);

    try {
      const mysql = getMySQL();
      let reportData = null;
      let reportType = 'complaint';

      if (input.id.startsWith('SAFE-')) {
        reportType = 'safety';
        reportData = await mysql.queryOne(
          `SELECT * FROM safety_reports WHERE report_id = ?`,
          [input.id]
        );
      } else {
        reportData = await mysql.queryOne(
          `SELECT * FROM complaints WHERE complaint_id = ?`,
          [input.id]
        );
      }

      if (!reportData) {
        throw new Error('Report not found');
      }

      if (reportType === 'safety') {
        const categories = reportData.categories ? JSON.parse(reportData.categories) : [];
        const evidence = reportData.evidence_files ? JSON.parse(reportData.evidence_files) : [];
        const peopleInvolved = reportData.people_involved ? JSON.parse(reportData.people_involved) : [];

        return {
          id: reportData.report_id,
          complaintId: reportData.report_id,
          trackingId: reportData.tracking_id,
          reportType: 'safety',
          date: reportData.incident_date,
          time: reportData.incident_time || '',
          type: categories.map((c: any) => c.name).join(', '),
          categoryId: categories.length > 0 ? categories[0].id : '',
          subCategoryId: '',
          categories,
          title: reportData.title,
          description: reportData.description,
          location: reportData.location,
          severity: reportData.severity,
          personInvolved: reportData.person_involved,
          status: reportData.status,
          people: peopleInvolved,
          evidence: evidence.map((e: any, index: number) => ({
            id: `${index + 1}`,
            name: e.name,
            size: e.size,
            url: e.url,
          })),
          createdAt: reportData.submitted_at,
          updatedAt: reportData.updated_at,
          updates: [],
        };
      } else {
        const witnessDetails = reportData.witness_details ? JSON.parse(reportData.witness_details) : [];

        return {
          id: reportData.complaint_id,
          complaintId: reportData.complaint_id,
          trackingId: reportData.tracking_id,
          reportType: 'complaint',
          date: reportData.incident_date,
          time: reportData.incident_time || '',
          type: 'POSH Complaint',
          categoryId: reportData.harassment_type,
          subCategoryId: '',
          title: reportData.description.substring(0, 100),
          description: reportData.description,
          location: reportData.incident_location,
          severity: reportData.severity,
          status: reportData.status,
          people: witnessDetails.map((w: any) => ({
            name: w.name,
            role: w.designation || 'Witness',
            department: w.department,
          })),
          evidence: [],
          createdAt: reportData.filing_date,
          updatedAt: reportData.updated_at,
          updates: [],
        };
      }
    } catch (error) {
      console.error('[Get Complaint] Database error:', error);
      throw new Error('Failed to fetch report');
    }
  });
