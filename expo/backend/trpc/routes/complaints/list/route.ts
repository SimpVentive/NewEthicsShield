import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';
import z from 'zod';

type DashboardStatus = 'pending' | 'investigating' | 'resolved' | 'closed';

const DASHBOARD_STATUS: Record<string, DashboardStatus> = {
  pending: 'pending',
  submitted: 'pending',
  acknowledged: 'pending',
  triggered: 'pending',
  under_investigation: 'investigating',
  under_inquiry: 'investigating',
  conciliation_requested: 'investigating',
  inquiry_completed: 'investigating',
  action_recommended: 'investigating',
  in_progress: 'investigating',
  resolved: 'resolved',
  action_taken: 'resolved',
  contained: 'resolved',
  closed: 'closed',
  dismissed: 'closed',
  withdrawn: 'closed',
};

function toDashboardStatus(status: string | null | undefined): DashboardStatus {
  return DASHBOARD_STATUS[status ?? ''] ?? 'pending';
}

/*
export const listComplaintsProcedure = publicProcedure
  .input(z.object({
    userId: z.string(), // Add userId as an input parameter
  }))
  .query(async ({ input }) => {
    console.log('[List Complaints] Fetching complaints for user:', input.userId);
    
    try {
      const mysql = getMySQL();

      // Modify queries to include userId if needed, for example, filter by userId
      const safetyReports = await mysql.query<any>(
        `SELECT 
          report_id as id,
          report_id as complaintId,
          tracking_id as trackingId,
          title,
          description,
          location,
          incident_date as date,
          incident_time as time,
          severity,
          status,
          categories,
          person_involved as personInvolved,
          evidence_files as evidenceFiles,
          submitted_at as createdAt,
          updated_at as updatedAt,
          'safety' as reportType
        FROM safety_reports
        WHERE user_id = ?  -- Filter by userId
        ORDER BY submitted_at DESC
        LIMIT 100`,
        [input.userId]  // Pass userId to the query
      );

      const poshComplaints = await mysql.query<any>(
        `SELECT 
          complaint_id as id,
          complaint_id as complaintId,
          tracking_id as trackingId,
          description as title,
          description,
          incident_location as location,
          incident_date as date,
          incident_time as time,
          severity,
          status,
          filing_date as createdAt,
          updated_at as updatedAt,
          'complaint' as reportType
        FROM complaints
        WHERE user_id = ?  -- Filter by userId
        ORDER BY filing_date DESC
        LIMIT 100`,
        [input.userId]  // Pass userId to the query
      );

      // The rest of the code remains the same...
    } catch (error) {
      console.error('[List Complaints] Database error:', error);
      return [];
    }
  });
*/
//export const listComplaintsProcedure = publicProcedure.query(async () => {
export const listComplaintsProcedure = publicProcedure
  .input(z.object({
    userId: z.string(), // Add userId as an input parameter
  }))
  .query(async ({ input }) => {
    console.log('[List Complaints] Fetching complaints for user:', input.userId);

  try {
    const mysql = getMySQL();

    const safetyReports = await mysql.query<any>(
      `SELECT 
        report_id as id,
        report_id as complaintId,
        tracking_id as trackingId,
        title,
        description,
        location,
        incident_date as date,
        incident_time as time,
        severity,
        status,
        categories,
        person_involved as personInvolved,
        evidence_files as evidenceFiles,
        submitted_at as createdAt,
        updated_at as updatedAt,
        'safety' as reportType
      FROM safety_reports
      WHERE user_id = ?  -- Filter by userId
        ORDER BY submitted_at DESC
        LIMIT 100`,
        [input.userId]  // Pass userId to the query
    );

    const poshComplaints = await mysql.query<any>(
      `SELECT 
        complaint_id as id,
        complaint_id as complaintId,
        tracking_id as trackingId,
        description as title,
        description,
        incident_location as location,
        incident_date as date,
        incident_time as time,
        categories,
        severity,
        status,
        filing_date as createdAt,
        updated_at as updatedAt,
        'complaint' as reportType
      FROM complaints
      WHERE user_id = ?  -- Filter by userId
        ORDER BY filing_date DESC
        LIMIT 100`,
        [input.userId]  // Pass userId to the query
    );

    const allReports = [...safetyReports, ...poshComplaints]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(report => {
        let categories = [];
        let evidenceCount = 0;

        if (report.reportType === 'safety') {
          try {
            categories = report.categories ? JSON.parse(report.categories) : [];
            const evidence = report.evidenceFiles ? JSON.parse(report.evidenceFiles) : [];
            evidenceCount = evidence.length;
          } catch (e) {
            console.error('[List Complaints] Error parsing JSON:', e);
          }
        }
        if (report.reportType === 'complaint') {
          try {
            categories = report.categories ? JSON.parse(report.categories) : [];
          } catch (e) {
            console.error('[List Complaints] Error parsing JSON:', e);
          }
        }
        //console.log(report);
        //console.log(categories);
        return {
          id: report.id,
          complaintId: report.complaintId,
          trackingId: report.trackingId,
          date: report.date ? new Date(report.date).toISOString().split('T')[0] : '', // ✅ YYYY-MM-DD format
          time: report.time || '',
          type: report.reportType === 'safety' 
            ? (categories.length > 0 ? categories.map((c: any) => c.name).join(', ') : 'Safety Report')
            : (categories.length > 0 ? categories.map((c: any) => c.name).join(', ') : 'POSH Complaint'),
          title: report.title,
          description: report.description,
          location: report.location,
          severity: report.severity,
          evidence: `${evidenceCount} file${evidenceCount !== 1 ? 's' : ''}`,
          status: toDashboardStatus(report.status),
          reportType: report.reportType,
          categoryId: categories.length > 0 ? categories[0].id : '',
          subCategoryId: '',
          createdAt: report.createdAt,
          updatedAt: report.updatedAt,
        };
      });

    console.log(`[List Complaints] Found ${allReports.length} reports (${safetyReports.length} safety, ${poshComplaints.length} POSH)`);

    return allReports;
  } catch (error) {
    console.error('[List Complaints] Database error:', error);
    throw new Error('Could not load your complaints. Please try again.');
  }
});
