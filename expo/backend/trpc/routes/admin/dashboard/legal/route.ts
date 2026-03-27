import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { db } from "../../../../../db/client";

export const legalDashboardProcedure = protectedProcedure.query(async () => {
  const mockMetrics = {
    legalReviewRequired: 5,
    legalReviewThisWeek: 2,
    documentation: 98,
    reportsDue: 12,
    potentialExposure: 450000
  };

  const mockRiskByCategory = [
    { category: 'POSH', count: 3 },
    { category: 'Financial Fraud', count: 5 },
    { category: 'Anti-Corruption', count: 2 },
    { category: 'Data Privacy', count: 3 },
    { category: 'Code of Conduct', count: 2 }
  ];

  const mockRegulatoryDeadlines = [
    { period: 'This Week', count: 2 },
    { period: 'Next Week', count: 3 },
    { period: 'This Month', count: 5 },
    { period: 'Next Month', count: 2 }
  ];

  const mockLegalCases = [
    { caseId: 'POSH-2024-018', legalIssue: 'External Complaint', impact: 'High', counsel: 'External', priority: 'High', action: 'Response Due' },
    { caseId: 'WB-2024-007', legalIssue: 'Regulatory Probe', impact: 'Medium', counsel: 'Internal', priority: 'High', action: 'Documentation' },
    { caseId: 'AC-2024-003', legalIssue: 'Policy Clarify', impact: 'Low', counsel: 'Internal', priority: 'Medium', action: 'Opinion' }
  ];

  return {
    metrics: mockMetrics,
    riskByCategory: mockRiskByCategory,
    regulatoryDeadlines: mockRegulatoryDeadlines,
    legalCases: mockLegalCases
  };

  /*
  const result = await db.query(`
    WITH legal_review AS (
      SELECT 
        COUNT(*) FILTER (WHERE requires_legal_review = true AND legal_review_completed = false) as pending_review,
        COUNT(*) FILTER (WHERE requires_legal_review = true AND legal_review_completed = false
          AND created_at >= NOW() - INTERVAL '7 days') as pending_review_this_week
      FROM complaints
    ),
    documentation_metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE documentation_complete = true)::FLOAT / NULLIF(COUNT(*), 0) * 100 as documentation_rate
      FROM complaints
      WHERE created_at >= NOW() - INTERVAL '30 days'
    ),
    report_metrics AS (
      SELECT 
        COUNT(*) as reports_due
      FROM annual_reports
      WHERE submission_date IS NULL
        AND due_date >= NOW()
    ),
    exposure_metrics AS (
      SELECT 
        SUM(potential_exposure_amount) as total_exposure
      FROM complaints
      WHERE status IN ('open', 'under_investigation', 'pending_action')
        AND severity IN ('severe', 'major')
    ),
    risk_by_category AS (
      SELECT 
        CASE 
          WHEN harassment_type IN ('physical_contact', 'demand_sexual_favours', 'sexually_coloured_remarks', 'showing_pornography', 'other_unwelcome_physical_verbal_nonverbal_conduct') THEN 'POSH'
          WHEN complaint_type = 'financial_fraud' THEN 'Financial Fraud'
          WHEN complaint_type = 'anti_corruption' THEN 'Anti-Corruption'
          WHEN complaint_type = 'data_privacy' THEN 'Data Privacy'
          WHEN complaint_type = 'code_of_conduct' THEN 'Code of Conduct'
          ELSE 'Other'
        END as category,
        COUNT(*) as count
      FROM complaints
      WHERE created_at >= NOW() - INTERVAL '1 year'
        AND severity IN ('severe', 'major')
      GROUP BY category
    ),
    regulatory_deadlines AS (
      SELECT 
        CASE 
          WHEN due_date <= NOW() + INTERVAL '7 days' THEN 'This Week'
          WHEN due_date <= NOW() + INTERVAL '14 days' THEN 'Next Week'
          WHEN due_date <= NOW() + INTERVAL '30 days' THEN 'This Month'
          ELSE 'Next Month'
        END as period,
        COUNT(*) as count
      FROM (
        SELECT created_at + INTERVAL '90 days' as due_date FROM complaints WHERE status = 'under_investigation'
        UNION ALL
        SELECT due_date FROM annual_reports WHERE submission_date IS NULL
      ) t
      GROUP BY period
    ),
    legal_intervention_cases AS (
      SELECT 
        c.complaint_id as case_id,
        CASE 
          WHEN c.severity = 'severe' THEN 'External Complaint'
          WHEN c.requires_legal_review = true THEN 'Regulatory Probe'
          ELSE 'Policy Clarify'
        END as legal_issue,
        CASE 
          WHEN c.severity = 'severe' THEN 'High'
          WHEN c.severity = 'major' THEN 'Medium'
          ELSE 'Low'
        END as impact,
        'Internal' as counsel,
        CASE 
          WHEN c.severity = 'severe' THEN 'High'
          WHEN c.severity = 'major' THEN 'High'
          WHEN c.severity = 'moderate' THEN 'Medium'
          ELSE 'Low'
        END as priority,
        CASE 
          WHEN c.requires_legal_review = true AND c.legal_review_completed = false THEN 'Response Due'
          WHEN c.status = 'under_investigation' THEN 'Documentation'
          ELSE 'Opinion'
        END as action
      FROM complaints c
      WHERE c.requires_legal_review = true OR c.severity IN ('severe', 'major')
      ORDER BY 
        CASE c.severity 
          WHEN 'severe' THEN 1
          WHEN 'major' THEN 2
          WHEN 'moderate' THEN 3
          ELSE 4
        END,
        c.created_at DESC
      LIMIT 10
    )
    SELECT 
      json_build_object(
        'legalReviewRequired', COALESCE(lr.pending_review, 0),
        'legalReviewThisWeek', COALESCE(lr.pending_review_this_week, 0),
        'documentation', ROUND(COALESCE(dm.documentation_rate, 0), 1),
        'reportsDue', COALESCE(rm.reports_due, 0),
        'potentialExposure', COALESCE(em.total_exposure, 0)
      ) as metrics,
      
      (SELECT json_agg(json_build_object(
        'category', category,
        'count', count
      )) FROM risk_by_category) as riskByCategory,
      
      (SELECT json_agg(json_build_object(
        'period', period,
        'count', count
      )) FROM regulatory_deadlines) as regulatoryDeadlines,
      
      (SELECT json_agg(json_build_object(
        'caseId', case_id,
        'legalIssue', legal_issue,
        'impact', impact,
        'counsel', counsel,
        'priority', priority,
        'action', action
      )) FROM legal_intervention_cases) as legalCases
      
    FROM legal_review lr, documentation_metrics dm, report_metrics rm, exposure_metrics em
  `);*/

  /*return result.rows[0] || {
    metrics: {
      legalReviewRequired: 0,
      legalReviewThisWeek: 0,
      documentation: 0,
      reportsDue: 0,
      potentialExposure: 0
    },
    riskByCategory: [],
    regulatoryDeadlines: [],
    legalCases: []
  };*/
});
