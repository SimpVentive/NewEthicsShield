import { z } from 'zod';
import { publicProcedure, userProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

const getComplaintSchema = z.object({ id: z.string() });
function safeJsonParse(value: any) {
  if (!value) return [];
  try {
    if (typeof value === 'object') return value; // already parsed by MySQL
    return JSON.parse(value);
  } catch (err) {
    console.warn("Invalid JSON detected:", value);
    return [];
  }
}

export const getComplaintProcedure = userProcedure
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
        const categories = safeJsonParse(reportData.categories);
        const evidence = safeJsonParse(reportData.evidence_files);
        const peopleInvolved = safeJsonParse(reportData.people_involved);

        return {
          id: reportData.id,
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
        const categories = safeJsonParse(reportData.categories);
        const evidence = safeJsonParse(reportData.evidence_files);
        const peopleInvolved = safeJsonParse(reportData.people_involved);

        //console.log(reportData);
        return {
          id: reportData.id,
          complaintId: reportData.complaint_id,
          trackingId: reportData.tracking_id,
          reportType: 'complaint',
          date: reportData.incident_date,
          time: reportData.incident_time || '',
          type: categories.map((c: any) => c.name).join(', '),
          categoryId: categories.length > 0 ? categories[0].id : '',
          subCategoryId: '',
          title: reportData.description.substring(0, 100),
          description: reportData.description,
          location: reportData.incident_location,
          severity: reportData.severity,
          status: reportData.status,
          people: peopleInvolved,
          evidence: evidence.map((e: any, index: number) => ({
            id: `${index + 1}`,
            name: e.name,
            size: e.size,
            url: e.url,
          })),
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
