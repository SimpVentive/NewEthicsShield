import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

export const listComplaintsProcedure = publicProcedure.query(async () => {
  console.log('[List Complaints] Fetching complaints from database');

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
      ORDER BY submitted_at DESC
      LIMIT 100`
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
      ORDER BY filing_date DESC
      LIMIT 100`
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
        console.log(report);
        return {
          id: report.id,
          complaintId: report.complaintId,
          trackingId: report.trackingId,
          date: report.date ? new Date(report.date).toISOString().split('T')[0] : '', // ✅ YYYY-MM-DD format
          time: report.time || '',
          type: report.reportType === 'safety' 
            ? (categories.length > 0 ? categories.map((c: any) => c.name).join(', ') : 'Safety Report')
            : 'POSH Complaint',
          title: report.title,
          description: report.description,
          location: report.location,
          severity: report.severity,
          evidence: `${evidenceCount} file${evidenceCount !== 1 ? 's' : ''}`,
          status: report.status,
          reportType: report.reportType,
          categoryId: report.reportType === 'safety' && categories.length > 0 ? categories[0].id : '',
          subCategoryId: '',
          createdAt: report.createdAt,
          updatedAt: report.updatedAt,
        };
      });

    console.log(`[List Complaints] Found ${allReports.length} reports (${safetyReports.length} safety, ${poshComplaints.length} POSH)`);

    return allReports;
  } catch (error) {
    console.error('[List Complaints] Database error:', error);
    return [];
  }
});
