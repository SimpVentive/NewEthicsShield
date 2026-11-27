import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const listAllCasesProcedure = protectedProcedure
  .input(
    z.object({
      status: z.string().optional(),
      priority: z.string().optional(),
      assignedTo: z.string().optional(),
      category: z.enum(['complaint', 'safety', 'all']).optional().default('all'),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    const offset = (input.page - 1) * input.limit;

    let complaintsQuery = `
      SELECT 
        c.id,
        c.complaint_id as case_id,
        c.title,
        c.description,
        c.status,
        c.severity,
        c.filing_date as created_at,
        c.updated_at,
        c.reporter_name,
        c.is_anonymous,
        c.tracking_id,
        c.categories,
        '' as sub_category,
        c.incident_location as location,
        i.inquiry_committee_members as member,
        'complaint' as case_type
      FROM complaints c
      LEFT JOIN inquiries i ON c.id = i.complaint_id
      WHERE 1=1
    `;

    let safetyQuery = `
      SELECT 
        sr.id,
        sr.report_id as case_id,
        sr.title,
        sr.description,
        sr.status,
        sr.severity,
        sr.submitted_at as created_at,
        sr.updated_at,
        sr.reporter_name,
        sr.is_anonymous,
        sr.tracking_id,
        sr.categories,
        sr.categories as sub_category,
        sr.location,
        sr.assigned_investigator_id as member,
        'safety' as case_type
      FROM safety_reports sr
      WHERE 1=1
    `;

    const params: any[] = [];

    if (input.status) {
      complaintsQuery += ` AND c.status = ?`;
      safetyQuery += ` AND sr.status = ?`;
      params.push(input.status);
    }

    if (input.priority) {
      complaintsQuery += ` AND c.severity = ?`;
      safetyQuery += ` AND sr.severity = ?`;
      params.push(input.priority);
    }

    if (input.search) {
      const searchPattern = `%${input.search}%`;
      complaintsQuery += ` AND (c.complaint_id LIKE ? OR c.title LIKE ? OR c.description LIKE ? OR c.respondent_name LIKE ?)`;
      safetyQuery += ` AND (sr.report_id LIKE ? OR sr.title LIKE ? OR sr.description LIKE ?)`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    const unionQuery = input.category === 'all'
      ? `(${complaintsQuery}) UNION ALL (${safetyQuery})`
      : input.category === 'complaint'
      ? complaintsQuery
      : safetyQuery;

    const finalQuery = `
      SELECT * FROM (${unionQuery}) as all_cases
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;

    const countQuery = `
      SELECT COUNT(*) as total FROM (${unionQuery}) as all_cases
    `;

    const searchParams = input.category === 'all' 
      ? [...params, ...params] 
      : params;

    const cases = await mysql.query<any>(finalQuery, [...searchParams, input.limit, offset]);
    const totalResult = await mysql.queryOne<any>(countQuery, searchParams);
    const total = totalResult?.total || 0;

    const enrichedCases = await Promise.all(
      cases.map(async (caseItem: any) => {
        const daysSinceFiling = Math.floor(
          (Date.now() - new Date(caseItem.created_at).getTime()) / (1000 * 60 * 60 * 24)
        );

        const slaDeadline = caseItem.case_type === 'complaint' 
          ? new Date(new Date(caseItem.created_at).getTime() + 90 * 24 * 60 * 60 * 1000)
          : new Date(new Date(caseItem.created_at).getTime() + 30 * 24 * 60 * 60 * 1000);

        const hoursRemaining = Math.floor((slaDeadline.getTime() - Date.now()) / (1000 * 60 * 60));
        
        let slaStatus: 'within_sla' | 'approaching_deadline' | 'overdue';
        if (hoursRemaining < 0) {
          slaStatus = 'overdue';
        } else if (hoursRemaining < 48) {
          slaStatus = 'approaching_deadline';
        } else {
          slaStatus = 'within_sla';
        }

        let assignedTo = null;
        if (caseItem.case_type === 'safety' && caseItem.assigned_investigator_id) {
          const investigator = await mysql.queryOne<any>(
            'SELECT id, name, role FROM users WHERE id = ?',
            [caseItem.assigned_investigator_id]
          );
          if (investigator) {
            assignedTo = {
              id: investigator.id,
              name: investigator.name,
              role: 'investigator',
            };
          }
        } else if (caseItem.case_type === 'complaint' && caseItem.inquiry_committee_members) {
          const members = await mysql.query<any>(
            `SELECT id, name, role FROM users WHERE id IN (${caseItem.inquiry_committee_members.map(() => '?').join(',')})`,
            caseItem.inquiry_committee_members
          );
          if (members.length > 0) {
            assignedTo = {
              id: members[0].id,
              name: 'Committee (' + members.length + ' members)',
              role: 'committee',
            };
          }
        }

        let categories = [];

        if (caseItem.case_type === 'safety') {
          categories = Array.isArray(caseItem.categories)
            ? caseItem.categories
            : [];
        }
        
        if (caseItem.case_type === 'complaint') {
          categories = Array.isArray(caseItem.categories)
            ? caseItem.categories
            : [];
        }

        //console.log(caseItem);
        return {
          id: caseItem.case_id,
          complaintId: caseItem.case_id,
          category: caseItem.case_type === 'safety' 
            ? (categories.length > 0 ? categories.map((c: any) => c.name).join(', ') : 'Safety Report')
            : (categories.length > 0 ? categories.map((c: any) => c.name).join(', ') : 'POSH Complaint'),
          subCategory: caseItem.sub_category,
          title: caseItem.title,
          status: caseItem.status,
          priority: caseItem.severity || 'medium',
          assignedTo,
          submittedBy: {
            id: caseItem.id,
            name: caseItem.is_anonymous ? 'Anonymous' : (caseItem.reporter_name || caseItem.respondent_name || 'Unknown'),
            isAnonymous: caseItem.is_anonymous || false,
          },
          submittedAt: caseItem.created_at,
          dueDate: slaDeadline.toISOString(),
          slaStatus,
          hoursRemaining,
          lastUpdated: caseItem.updated_at,
          tags: [caseItem.case_type],
          case_type: caseItem.case_type,
          location: caseItem.location || '',
          department: caseItem.department || '',
        };
      })
    );

    const summary = {
      total,
      submitted: enrichedCases.filter(c => c.status === 'submitted').length,
      acknowledged: enrichedCases.filter(c => c.status === 'acknowledged').length,
      underInvestigation: enrichedCases.filter(c => c.status === 'under_inquiry' || c.status === 'under_investigation').length,
      completed: enrichedCases.filter(c => c.status === 'inquiry_completed' || c.status === 'resolved').length,
      closed: enrichedCases.filter(c => c.status === 'closed').length,
      overdue: enrichedCases.filter(c => c.slaStatus === 'overdue').length,
    };

    return {
      cases: enrichedCases,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
      summary,
    };
  });
