import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { db } from "../../../../../db/client";

export const chroDashboardProcedure = protectedProcedure.query(async () => {
  const mockMetrics = {
    activePoshCases: 8,
    poshCasesThisWeek: 1,
    codeOfConductCases: 15,
    conductCasesChange: -3,
    mandatoryTraining: 92,
    avgResolutionDays: 18
  };

  const mockEmployeeCategories = [
    { category: 'Employees', count: 180 },
    { category: 'Contractors', count: 35 },
    { category: 'Vendors', count: 25 },
    { category: 'Ex-Employees', count: 10 }
  ];

  const mockDeptTraining = [
    { department: 'Sales', trainingPercentage: 88 },
    { department: 'Engineering', trainingPercentage: 95 },
    { department: 'Finance', trainingPercentage: 98 },
    { department: 'HR', trainingPercentage: 100 },
    { department: 'Operations', trainingPercentage: 92 }
  ];

  const mockRecentCases = [
    { caseId: 'POSH-2024-020', complainant: 'Employee', category: 'Verbal Harassment', assignedTo: 'IC Committee', status: 'Investigating', dueDate: '2025-12-15' },
    { caseId: 'COC-2024-045', complainant: 'Manager', category: 'Misconduct', assignedTo: 'HR Team', status: 'Review', dueDate: '2025-12-10' },
    { caseId: 'POSH-2024-021', complainant: 'Contractor', category: 'Inappropriate', assignedTo: 'IC Committee', status: 'Investigating', dueDate: '2025-12-22' },
    { caseId: 'COC-2024-046', complainant: 'Employee', category: 'Policy Violation', assignedTo: 'Dept Head', status: 'Review', dueDate: '2025-12-08' }
  ];

  return {
    metrics: mockMetrics,
    employeeCategories: mockEmployeeCategories,
    deptTraining: mockDeptTraining,
    recentCases: mockRecentCases
  };

  /*
  const result = await db.query(`
    WITH posh_metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE harassment_type IN ('physical_contact', 'demand_sexual_favours', 'sexually_coloured_remarks', 'showing_pornography', 'other_unwelcome_physical_verbal_nonverbal_conduct')
          AND status IN ('open', 'under_investigation', 'pending_action')) as active_posh_cases,
        COUNT(*) FILTER (WHERE harassment_type IN ('physical_contact', 'demand_sexual_favours', 'sexually_coloured_remarks', 'showing_pornography', 'other_unwelcome_physical_verbal_nonverbal_conduct')
          AND status IN ('open', 'under_investigation', 'pending_action')
          AND created_at >= NOW() - INTERVAL '7 days') as posh_cases_this_week
      FROM complaints
    ),
    conduct_metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE complaint_type = 'code_of_conduct' AND status IN ('open', 'under_investigation')) as code_of_conduct_cases,
        COUNT(*) FILTER (WHERE complaint_type = 'code_of_conduct' AND status IN ('open', 'under_investigation')
          AND created_at >= NOW() - INTERVAL '30 days') as conduct_cases_this_month,
        COUNT(*) FILTER (WHERE complaint_type = 'code_of_conduct' AND status IN ('open', 'under_investigation')
          AND created_at >= NOW() - INTERVAL '60 days') as conduct_cases_last_month
      FROM complaints
    ),
    training_metrics AS (
      SELECT 
        COUNT(*) FILTER (WHERE training_completed = true)::FLOAT / NULLIF(COUNT(*), 0) * 100 as mandatory_training
      FROM icc_members
    ),
    resolution_metrics AS (
      SELECT 
        AVG(EXTRACT(day FROM resolved_at - created_at))::INT as avg_resolution_days
      FROM complaints
      WHERE resolved_at IS NOT NULL
        AND resolved_at >= NOW() - INTERVAL '90 days'
    ),
    employee_categories AS (
      SELECT 
        CASE 
          WHEN is_contract_employee = false THEN 'Employees'
          WHEN is_contract_employee = true THEN 'Contractors'
          ELSE 'Others'
        END as category,
        COUNT(*) as count
      FROM aggrieved_women
      GROUP BY category
    ),
    dept_training AS (
      SELECT 
        department,
        COUNT(*) FILTER (WHERE training_completed = true)::FLOAT / NULLIF(COUNT(*), 0) * 100 as training_percentage
      FROM (
        SELECT DISTINCT ON (user_id)
          user_id,
          department,
          training_completed
        FROM icc_members im
        LEFT JOIN aggrieved_women aw ON im.user_id::TEXT = aw.employee_id
      ) t
      WHERE department IS NOT NULL
      GROUP BY department
      ORDER BY department
      LIMIT 5
    ),
    recent_cases AS (
      SELECT 
        c.complaint_id as case_id,
        CASE 
          WHEN c.is_anonymous = true THEN 'Anonymous'
          ELSE aw.name
        END as complainant,
        c.harassment_type as category,
        'IC Committee' as assigned_to,
        c.status,
        (c.created_at + INTERVAL '90 days')::DATE as due_date
      FROM complaints c
      LEFT JOIN aggrieved_women aw ON c.aggrieved_woman_id = aw.id
      WHERE c.status IN ('open', 'under_investigation', 'pending_action')
      ORDER BY c.created_at DESC
      LIMIT 10
    )
    SELECT 
      json_build_object(
        'activePoshCases', COALESCE(pm.active_posh_cases, 0),
        'poshCasesThisWeek', COALESCE(pm.posh_cases_this_week, 0),
        'codeOfConductCases', COALESCE(cm.code_of_conduct_cases, 0),
        'conductCasesChange', COALESCE(cm.conduct_cases_last_month - cm.conduct_cases_this_month, 0),
        'mandatoryTraining', ROUND(COALESCE(tm.mandatory_training, 0), 1),
        'avgResolutionDays', COALESCE(rm.avg_resolution_days, 0)
      ) as metrics,
      
      (SELECT json_agg(json_build_object(
        'category', category,
        'count', count
      )) FROM employee_categories) as employeeCategories,
      
      (SELECT json_agg(json_build_object(
        'department', department,
        'trainingPercentage', ROUND(training_percentage, 1)
      )) FROM dept_training) as deptTraining,
      
      (SELECT json_agg(json_build_object(
        'caseId', case_id,
        'complainant', complainant,
        'category', category,
        'assignedTo', assigned_to,
        'status', status,
        'dueDate', due_date
      )) FROM recent_cases) as recentCases
      
    FROM posh_metrics pm, conduct_metrics cm, training_metrics tm, resolution_metrics rm
  `);*/

  /*return result.rows[0] || {
    metrics: {
      activePoshCases: 0,
      poshCasesThisWeek: 0,
      codeOfConductCases: 0,
      conductCasesChange: 0,
      mandatoryTraining: 0,
      avgResolutionDays: 0
    },
    employeeCategories: [],
    deptTraining: [],
    recentCases: []
  };*/
});
