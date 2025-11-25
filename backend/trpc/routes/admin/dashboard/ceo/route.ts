import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { db } from "../../../../../db/client";

export const ceoDashboardProcedure = publicProcedure.query(async () => {
  const mockMetrics = {
    openCases: 23,
    openCasesThisWeek: 2,
    slaCompliance: 87,
    slaComplianceChange: 5,
    trainingCompletion: 94,
    complianceInvestment: 2300000,
    complianceROI: 340
  };

  const mockDepartmentCases = [
    { department: 'Sales', count: 8 },
    { department: 'Engineering', count: 5 },
    { department: 'Finance', count: 3 },
    { department: 'HR', count: 4 },
    { department: 'Operations', count: 2 },
    { department: 'Marketing', count: 1 }
  ];

  const mockCaseTrends = [
    { month: 'Jul', filed: 10, resolved: 8 },
    { month: 'Aug', filed: 12, resolved: 10 },
    { month: 'Sep', filed: 15, resolved: 13 },
    { month: 'Oct', filed: 14, resolved: 12 },
    { month: 'Nov', filed: 13, resolved: 15 },
    { month: 'Dec', filed: 11, resolved: 14 }
  ];

  const mockPriorityCases = [
    { id: '1', caseId: 'POSH-2024-018', type: 'Sexual Harassment', department: 'Sales', status: 'Investigating', daysOpen: 45, risk: 'High' },
    { id: '2', caseId: 'WB-2024-007', type: 'Financial Fraud', department: 'Finance', status: 'Escalated', daysOpen: 32, risk: 'High' },
    { id: '3', caseId: 'POSH-2024-019', type: 'Workplace Harassment', department: 'Engineering', status: 'Investigating', daysOpen: 28, risk: 'Medium' },
    { id: '4', caseId: 'AC-2024-003', type: 'Conflict of Interest', department: 'Procurement', status: 'Review', daysOpen: 12, risk: 'Medium' }
  ];

  return {
    metrics: mockMetrics,
    departmentCases: mockDepartmentCases,
    caseTrends: mockCaseTrends,
    priorityCases: mockPriorityCases
  };

  /*
  const result = await db.query(`
    WITH metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE status IN ('open', 'under_investigation', 'pending_action')) as open_cases,
        COUNT(*) FILTER (WHERE 
          status IN ('open', 'under_investigation', 'pending_action') 
          AND created_at >= NOW() - INTERVAL '7 days'
        ) as open_cases_this_week,
        
        COUNT(*) FILTER (WHERE 
          created_at >= NOW() - INTERVAL '90 days'
          AND (EXTRACT(epoch FROM (COALESCE(resolved_at, NOW()) - created_at))/86400) <= 
          CASE 
            WHEN severity = 'severe' THEN 30
            WHEN severity = 'major' THEN 60
            ELSE 90
          END
        )::FLOAT / NULLIF(COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '90 days'), 0) * 100 as sla_compliance,
        
        COUNT(*) FILTER (WHERE 
          created_at >= NOW() - INTERVAL '60 days'
          AND (EXTRACT(epoch FROM (COALESCE(resolved_at, NOW()) - created_at))/86400) <= 
          CASE 
            WHEN severity = 'severe' THEN 30
            WHEN severity = 'major' THEN 60
            ELSE 90
          END
        )::FLOAT / NULLIF(COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days'), 0) * 100 as sla_compliance_last_month
        
      FROM complaints
    ),
    training_metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE training_completed = true)::FLOAT / NULLIF(COUNT(*), 0) * 100 as training_completion
      FROM icc_members
    ),
    case_trends AS (
      SELECT 
        TO_CHAR(created_at, 'Mon') as month,
        EXTRACT(MONTH FROM created_at) as month_num,
        COUNT(*) as filed,
        COUNT(*) FILTER (WHERE status = 'closed') as resolved
      FROM complaints
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY month, month_num
      ORDER BY month_num
    ),
    dept_cases AS (
      SELECT 
        COALESCE(department, 'Unknown') as department,
        COUNT(*) as count
      FROM complaints
      WHERE created_at >= NOW() - INTERVAL '1 year'
      GROUP BY department
    ),
    priority_cases AS (
      SELECT 
        c.id,
        c.complaint_id,
        c.harassment_type as type,
        c.respondent_department as department,
        c.status,
        EXTRACT(day FROM NOW() - c.created_at)::INT as days_open,
        CASE 
          WHEN c.severity = 'severe' AND EXTRACT(day FROM NOW() - c.created_at) > 30 THEN 'High'
          WHEN c.severity = 'major' AND EXTRACT(day FROM NOW() - c.created_at) > 60 THEN 'High'
          WHEN EXTRACT(day FROM NOW() - c.created_at) > 90 THEN 'High'
          WHEN c.severity IN ('severe', 'major') THEN 'Medium'
          ELSE 'Low'
        END as risk
      FROM complaints c
      WHERE c.status IN ('open', 'under_investigation', 'pending_action')
      ORDER BY 
        CASE 
          WHEN c.severity = 'severe' THEN 1
          WHEN c.severity = 'major' THEN 2
          WHEN c.severity = 'moderate' THEN 3
          ELSE 4
        END,
        c.created_at ASC
      LIMIT 10
    )
    SELECT 
      json_build_object(
        'openCases', m.open_cases,
        'openCasesThisWeek', m.open_cases_this_week,
        'slaCompliance', ROUND(COALESCE(m.sla_compliance, 0), 1),
        'slaComplianceChange', ROUND(COALESCE(m.sla_compliance - m.sla_compliance_last_month, 0), 1),
        'trainingCompletion', ROUND(COALESCE(tm.training_completion, 0), 1),
        'complianceInvestment', 2300000,
        'complianceROI', 340
      ) as metrics,
      
      (SELECT json_agg(json_build_object(
        'department', department,
        'count', count
      )) FROM dept_cases) as departmentCases,
      
      (SELECT json_agg(json_build_object(
        'month', month,
        'filed', filed,
        'resolved', resolved
      ) ORDER BY month_num) FROM case_trends) as caseTrends,
      
      (SELECT json_agg(json_build_object(
        'id', id,
        'caseId', complaint_id,
        'type', type,
        'department', department,
        'status', status,
        'daysOpen', days_open,
        'risk', risk
      )) FROM priority_cases) as priorityCases
      
    FROM metrics m, training_metrics tm
  `);*/

  /*return result.rows[0] || {
    metrics: {
      openCases: 0,
      openCasesThisWeek: 0,
      slaCompliance: 0,
      slaComplianceChange: 0,
      trainingCompletion: 0,
      complianceInvestment: 0,
      complianceROI: 0
    },
    departmentCases: [],
    caseTrends: [],
    priorityCases: []
  };*/
});
