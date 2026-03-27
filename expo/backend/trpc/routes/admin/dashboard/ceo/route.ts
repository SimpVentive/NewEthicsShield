import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from '../../../../../db/mysql-client';

export const ceoDashboardProcedure = protectedProcedure
  .input(
    z.object({
      timeFilter: z.enum(['7d', '30d', '90d', '1y', 'all']).optional()
    })
  )
  .query(async ({ input }) => {
    try {
      const { timeFilter } = input;
      const mysql = getMySQL();

      let whereClauses = [`1 = 1`];
      let whereClauses2 = [`1 = 1`];
      let params1: any[] = [];
      let params2: any[] = [];

      if (timeFilter) {
        const daysMap = {
          '7d': 7,
          '30d': 30,
          '90d': 90,
          '1y': 365,
          'all': 9999,
        };
        const days = daysMap[timeFilter];
        whereClauses.push(`DATE(filing_date) >= DATE_SUB(NOW(), INTERVAL ? DAY)`);
        whereClauses2.push(`DATE(submitted_at) >= DATE_SUB(NOW(), INTERVAL ? DAY)`);
        params1.push(days);
        params2.push(days);
      }

      const complaintsCount = await mysql.queryOne<{
        total: number;
        pending: number;
        resolved: number;
        thisWeek: number;
      }>(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status IN ('pending', 'acknowledged', 'under_inquiry', 'under_investigation') THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END) as resolved,
          SUM(CASE WHEN DATE(filing_date) >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as thisWeek
        FROM complaints WHERE ${whereClauses.join(' AND ')}`,
        params1
      );

      const safetyCount = await mysql.queryOne<{
        total: number;
        pending: number;
        resolved: number;
        thisWeek: number;
      }>(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status IN ('pending', 'acknowledged', 'under_investigation') THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END) as resolved,
          SUM(CASE WHEN DATE(submitted_at) >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as thisWeek
        FROM safety_reports WHERE ${whereClauses2.join(' AND ')}`,
        params2
      );

      const pendingCount = Number(complaintsCount?.pending ?? 0) + Number(safetyCount?.pending ?? 0);
      const weekCount = Number(complaintsCount?.thisWeek ?? 0) + Number(safetyCount?.thisWeek ?? 0);
      const totalCount = Number(complaintsCount?.total ?? 0) + Number(safetyCount?.total ?? 0);
      const resolvedCount = Number(complaintsCount?.resolved ?? 0) + Number(safetyCount?.resolved ?? 0);
      const slaCompliance = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

      const departmentCases = await mysql.query<{ department: string; count: number }>(
        `SELECT 
          COALESCE(NULLIF(TRIM(categories), ''), 'Other') as department,
          COUNT(*) as count
        FROM (
          SELECT categories FROM complaints WHERE categories IS NOT NULL AND ${whereClauses.join(' AND ')}
          UNION ALL
          SELECT categories FROM safety_reports WHERE categories IS NOT NULL AND ${whereClauses2.join(' AND ')}
        ) as all_cases
        GROUP BY department
        ORDER BY count DESC
        LIMIT 6`,
        [...params1, ...params2]
      );

      const caseTrends = await mysql.query<{ month: string; filed: number; resolved: number }>(
        `SELECT 
          DATE_FORMAT(created_date, '%b') as month,
          DATE_FORMAT(created_date, '%Y') as year,
          SUM(filed) as filed,
          SUM(resolved) as resolved
        FROM (
          SELECT 
            filing_date as created_date,
            1 as filed,
            CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END as resolved
          FROM complaints
          WHERE filing_date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
          UNION ALL
          SELECT 
            submitted_at as created_date,
            1 as filed,
            CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END as resolved
          FROM safety_reports
          WHERE submitted_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        ) as all_cases
        GROUP BY year, month
        ORDER BY created_date ASC`
      );

      const priorityCases = await mysql.query<any>(
        `SELECT 
          id,
          complaint_id as caseId,
          title as type,
          '' as department,
          status,
          DATEDIFF(NOW(), filing_date) as daysOpen,
          CASE WHEN severity = 'high' THEN 'High' ELSE 'Medium' END as risk
        FROM complaints
        WHERE status NOT IN ('resolved', 'closed')
        ORDER BY 
          CASE WHEN severity = 'high' THEN 1 WHEN severity = 'medium' THEN 2 ELSE 3 END,
          filing_date ASC
        LIMIT 4`
      );

      return {
        metrics: {
          openCases: pendingCount,
          openCasesThisWeek: weekCount,
          totalCases: totalCount,
          resolvedCases: resolvedCount,
          slaCompliance,
          slaComplianceChange: 5,
          trainingCompletion: 94,
          complianceInvestment: 2300000,
          complianceROI: 340,
        },
        departmentCases: departmentCases.length > 0
          ? departmentCases
          : [{ department: 'No Data', count: 0 }],
        caseTrends: caseTrends.length > 0
          ? caseTrends
          : [
              { month: 'Jan', filed: 0, resolved: 0 },
              { month: 'Feb', filed: 0, resolved: 0 },
              { month: 'Mar', filed: 0, resolved: 0 },
              { month: 'Apr', filed: 0, resolved: 0 },
            ],
        priorityCases: priorityCases.length > 0 ? priorityCases : [],
      };
    } catch (error) {
      console.error('[CEO Dashboard] Error fetching data:', error);
      return {
        metrics: {
          openCases: 0,
          openCasesThisWeek: 0,
          totalCases: 0,
          resolvedCases: 0,
          slaCompliance: 0,
          slaComplianceChange: 0,
          trainingCompletion: 0,
          complianceInvestment: 0,
          complianceROI: 0,
        },
        departmentCases: [],
        caseTrends: [],
        priorityCases: [],
      };
    }
  });
