import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const dashboardStatsProcedure = protectedProcedure
  .input(
    z.object({
      timeFilter: z.enum(['7d', '30d', '90d', '1y', 'all']).optional().default('30d'),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    const { timeFilter } = input;

    const daysMap = {
      '7d': 7,
      '30d': 30,
      '90d': 90,
      '1y': 365,
      'all': 9999,
    };
    const days = daysMap[timeFilter];

    const complaintsStats = await mysql.queryOne<{
      total: number;
      active: number;
      resolved: number;
      overdue: number;
    }>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status IN ('pending', 'acknowledged', 'conciliation_requested', 'under_investigation', 'investigation_completed', 'action_recommended', 'evidence_collection', 'committee_review', 'hearing_scheduled') THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status IN ('action_taken', 'closed','dismissed','withdrawn','resolved') THEN 1 ELSE 0 END) as resolved,
        SUM(CASE 
          WHEN status NOT IN ('action_taken', 'closed','dismissed','withdrawn','resolved') 
          AND DATEDIFF(NOW(), filing_date) > 
            CASE 
              WHEN severity = 'high' THEN 30
              WHEN severity = 'medium' THEN 60
              ELSE 90
            END
          THEN 1 
          ELSE 0 
        END) as overdue
      FROM complaints
      WHERE DATE(filing_date) >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
      OR ${days} = 9999`
    );

    const safetyStats = await mysql.queryOne<{
      total: number;
      active: number;
      resolved: number;
      overdue: number;
    }>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status IN ('pending', 'acknowledged', 'under_investigation') THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END) as resolved,
        SUM(CASE 
          WHEN status NOT IN ('resolved', 'closed') 
          AND DATEDIFF(NOW(), submitted_at) > 30
          THEN 1 
          ELSE 0 
        END) as overdue
      FROM safety_reports
      WHERE DATE(submitted_at) >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
      OR ${days} = 9999`
    );

    const totalComplaints = String(Number(complaintsStats?.total ?? 0) + Number(safetyStats?.total ?? 0));
    const activeInvestigations = String(Number(complaintsStats?.active ?? 0) + Number(safetyStats?.active ?? 0));
    const resolvedCases = String(Number(complaintsStats?.resolved ?? 0) + Number(safetyStats?.resolved ?? 0));
    const overdueHighPriority = String(Number(complaintsStats?.overdue ?? 0) + Number(safetyStats?.overdue ?? 0));

    const resolutionTime = await mysql.queryOne<{ avgDays: number }>(
      `SELECT AVG(DATEDIFF(resolved_at, filing_date)) as avgDays
      FROM complaints
      WHERE status IN ('action_taken', 'closed')
      AND resolved_at IS NOT NULL
      AND DATE(filing_date) >= DATE_SUB(NOW(), INTERVAL ${days} DAY)
      OR ${days} = 9999`
    );

    const totalComplaintsNum = Number(complaintsStats?.total ?? 0) + Number(safetyStats?.total ?? 0);
    const resolvedCasesNum = Number(complaintsStats?.resolved ?? 0) + Number(safetyStats?.resolved ?? 0);
    const complianceRate = totalComplaintsNum > 0 
      ? Math.round((resolvedCasesNum / totalComplaintsNum) * 100) 
      : 0;

    const usersCount = await mysql.queryOne<{ total: number }>(
      `SELECT COUNT(*) as total FROM users WHERE is_active = TRUE`
    );

    const trainingCompleted = await mysql.queryOne<{ completed: number }>(
      `SELECT COUNT(DISTINCT user_id) as completed
      FROM training_certificates
      WHERE is_active = TRUE`
    );

    const totalUsers = usersCount?.total || 0;
    const trainingsCompletedCount = trainingCompleted?.completed || 0;

    const categoryData = await mysql.query<{
      id: string;
      name: string;
      count: number;
    }>(
      `SELECT 
        cat.categoryId AS id, 
        cat.categoryName AS name,
        COUNT(*) AS count
      FROM (
        -- complaints
        SELECT 
          jt.id AS categoryId,
          jt.name AS categoryName
        FROM complaints c
        JOIN JSON_TABLE(
            c.categories,
            '$[*]' COLUMNS (
              id VARCHAR(255) PATH '$.id',
              name VARCHAR(255) PATH '$.name'
            )
        ) AS jt
        WHERE c.categories IS NOT NULL
        ${days !== 9999 ? `AND DATE(c.filing_date) >= DATE_SUB(NOW(), INTERVAL ${days} DAY)` : ''}

        UNION ALL

        -- safety reports
        SELECT 
          jt.id AS categoryId,
          jt.name AS categoryName
        FROM safety_reports s
        JOIN JSON_TABLE(
            s.categories,
            '$[*]' COLUMNS (
              id VARCHAR(255) PATH '$.id',
              name VARCHAR(255) PATH '$.name'
            )
        ) AS jt
        WHERE s.categories IS NOT NULL
        ${days !== 9999 ? `AND DATE(s.submitted_at) >= DATE_SUB(NOW(), INTERVAL ${days} DAY)` : ''}
      ) AS cat
      GROUP BY 
        cat.categoryId
      ORDER BY count DESC
      LIMIT 6;
      `
    );

    const monthlyTrends = await mysql.query<{
      month: string;
      filed: number;
      resolved: number;
      pending: number;
    }>(
      `SELECT 
        DATE_FORMAT(created_date, '%b') as month,
        SUM(filed) as filed,
        SUM(resolved) as resolved,
        SUM(pending) as pending
      FROM (
        SELECT 
          filing_date as created_date,
          1 as filed,
          CASE WHEN status IN ('action_taken', 'closed') THEN 1 ELSE 0 END as resolved,
          CASE WHEN status NOT IN ('action_taken', 'closed') THEN 1 ELSE 0 END as pending
        FROM complaints
        WHERE filing_date >= DATE_SUB(NOW(), INTERVAL 4 MONTH)
        UNION ALL
        SELECT 
          submitted_at as created_date,
          1 as filed,
          CASE WHEN status IN ('resolved', 'closed') THEN 1 ELSE 0 END as resolved,
          CASE WHEN status NOT IN ('resolved', 'closed') THEN 1 ELSE 0 END as pending
        FROM safety_reports
        WHERE submitted_at >= DATE_SUB(NOW(), INTERVAL 4 MONTH)
      ) as all_cases
      GROUP BY YEAR(created_date), MONTH(created_date), month
      ORDER BY YEAR(created_date), MONTH(created_date)
      LIMIT 4`
    );

    const enrichedCategories = categoryData.map((cat) => ({
      id: cat.id,
      name: cat.name,
      count: cat.count || 0,
      color: getCategoryColor(cat.id),
      trend: 0,
      icon: 'AlertCircle',
    }));

    return {
      stats: {
        totalComplaints,
        activeInvestigations,
        avgResolutionDays: Math.round(resolutionTime?.avgDays || 0),
        resolvedCases,
        overdueHighPriority,
        complianceRate,
        totalUsers,
        trainingsCompleted: trainingsCompletedCount,
      },
      categoryData: enrichedCategories.length > 0 ? enrichedCategories : [
        { name: 'No Data', id: 'no_data', count: 0, color: '#9ca3af', trend: 0, icon: 'AlertCircle' }
      ],
      trendData: monthlyTrends.length > 0 ? monthlyTrends : [
        { month: 'Jan', filed: 0, resolved: 0, pending: 0 },
        { month: 'Feb', filed: 0, resolved: 0, pending: 0 },
        { month: 'Mar', filed: 0, resolved: 0, pending: 0 },
        { month: 'Apr', filed: 0, resolved: 0, pending: 0 },
      ],
    };
  });

function getCategoryColor(category: string): string {
  const colorMap: Record<string, string> = {
    'posh': '#3b82f6',
    'financial': '#8b5cf6',
    'data-privacy': '#f59e0b',
    'harassment': '#ef4444',
    'corruption': '#10b981',
    'policy-violation': '#06b6d4',
    'safety': '#f97316',
    'other': '#6b7280',
  };
  return colorMap[category] || '#9ca3af';
}
