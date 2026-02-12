import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const caseDetailProcedure = protectedProcedure
  .input(
    z.object({
      caseId: z.string(),
    })
  )
  .query(async ({ input }) => {
    const { caseId } = input;
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      `SELECT c.*, u.name as complainant_name, u.employee_id, u.email as complainant_email, 
              u.department as complainant_department, u.designation as complainant_designation
       FROM complaints c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.complaint_id = ? OR c.id = ?`,
      [caseId, caseId]
    );

    if (!complaint) {
      throw new Error('Case not found');
    }

    const timeline = await mysql.query<any>(
      `SELECT event_type as event, description, performed_by_user_id, event_date as date
       FROM complaint_timeline
       WHERE complaint_id = ?
       ORDER BY event_date ASC`,
      [complaint.id]
    );

    const timelineWithActors = await Promise.all(
      timeline.map(async (t: any) => {
        let actorName = 'System';
        if (t.performed_by_user_id) {
          const actor = await mysql.queryOne<any>(
            'SELECT name FROM users WHERE id = ?',
            [t.performed_by_user_id]
          );
          actorName = actor?.name || 'Unknown';
        }
        return {
          date: t.date,
          event: t.event,
          description: t.description || '',
          actor: actorName,
        };
      })
    );

    const inquiry = await mysql.queryOne<any>(
      'SELECT * FROM inquiries WHERE complaint_id = ?',
      [complaint.id]
    );

    let committee = [];
    if (inquiry && inquiry.inquiry_committee_members) {
      try {
        const memberIds = typeof inquiry.inquiry_committee_members === 'string'
          ? JSON.parse(inquiry.inquiry_committee_members)
          : inquiry.inquiry_committee_members;
        
        if (Array.isArray(memberIds) && memberIds.length > 0) {
          const placeholders = memberIds.map(() => '?').join(',');
          committee = await mysql.query<any>(
            `SELECT id, name, email, phone, role, designation 
             FROM users 
             WHERE id IN (${placeholders})`,
            memberIds
          );
        }
      } catch (e) {
        console.error('Error parsing committee members:', e);
      }
    }

    const documents = await mysql.query<any>(
      `SELECT d.*, u.name as uploaded_by_name
       FROM documents d
       LEFT JOIN users u ON d.uploaded_by = u.id
       WHERE d.complaint_id = ?
       ORDER BY d.upload_date DESC`,
      [complaint.id]
    );

    const daysSinceFiling = Math.floor(
      (Date.now() - new Date(complaint.filing_date).getTime()) / (1000 * 60 * 60 * 24)
    );

    const slaDeadline = new Date(new Date(complaint.filing_date).getTime() + 90 * 24 * 60 * 60 * 1000);
    const slaStatus = Date.now() > slaDeadline.getTime() ? 'Breached' : 'On Track';

    const parsedCategories = (() => {
      try {
        return typeof complaint.categories === 'string' 
          ? JSON.parse(complaint.categories) 
          : complaint.categories;
      } catch {
        return [];
      }
    })();

    const peopleInvolved = (() => {
      try {
        return typeof complaint.people_involved === 'string'
          ? JSON.parse(complaint.people_involved)
          : complaint.people_involved || [];
      } catch {
        return [];
      }
    })();

    return {
      id: complaint.id,
      caseId: complaint.complaint_id,
      category: parsedCategories.length > 0 ? parsedCategories[0].name : 'POSH',
      title: complaint.title,
      description: complaint.description,
      status: complaint.status,
      priority: complaint.severity || 'Medium',
      severity: complaint.severity || 'Moderate',
      location: complaint.incident_location,
      department: complaint.respondent_department || 'N/A',
      createdAt: complaint.filing_date,
      updatedAt: complaint.updated_at,
      daysOpen: daysSinceFiling,
      slaDeadline: slaDeadline.toISOString(),
      slaStatus,
      complainant: {
        id: complaint.employee_id || complaint.user_id,
        name: complaint.is_anonymous ? 'Anonymous' : (complaint.complainant_name || complaint.reporter_name),
        email: complaint.is_anonymous ? 'Hidden' : (complaint.complainant_email || 'N/A'),
        employeeId: complaint.is_anonymous ? 'Hidden' : (complaint.employee_id || 'N/A'),
        department: complaint.complainant_department || 'N/A',
        designation: complaint.complainant_designation || 'N/A',
      },
      respondent: complaint.respondent_name ? {
        name: complaint.respondent_name,
        department: complaint.respondent_department || 'N/A',
        designation: complaint.respondent_designation || 'N/A',
      } : null,
      peopleInvolved,
      committee: committee.map((m: any) => ({
        id: m.id,
        name: m.name,
        role: m.role === 'presiding_officer' ? 'Presiding Officer' : 'Member',
        phone: m.phone || 'N/A',
        email: m.email || 'N/A',
        qualification: m.designation || 'N/A',
      })),
      timeline: timelineWithActors,
      documents: documents.map((d: any) => ({
        id: d.id,
        name: d.file_name,
        type: d.file_type,
        uploadedAt: d.upload_date,
        uploadedBy: d.uploaded_by_name || 'Unknown',
      })),
      findings: inquiry ? {
        status: inquiry.findings || 'In Progress',
        summary: inquiry.conclusion_of_investigation || 'Investigation in progress',
        evidence: inquiry.evidence_items || [],
        recommendation: inquiry.recommendations || 'Pending',
      } : null,
    };
  });
