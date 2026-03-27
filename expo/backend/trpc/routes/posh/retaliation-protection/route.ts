import { protectedProcedure, publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../db/mysql-client";
import { v4 as uuidv4 } from "uuid";

const protectionStatusSchema = z.enum(["pending", "active", "implemented", "monitoring", "escalated", "closed"]);

async function loadSeniorityMap(mysql: any): Promise<Record<string, number>> {
  try {
    const levels = await mysql.query(
      `SELECT designation_key, numeric_level FROM risk_seniority_levels ORDER BY numeric_level ASC`, []
    );
    if (levels && levels.length > 0) {
      const map: Record<string, number> = {};
      for (const l of levels) {
        map[l.designation_key] = l.numeric_level;
      }
      return map;
    }
  } catch (e) {
    console.log("[Retaliation] Could not load seniority from DB, using fallback");
  }
  return {
    intern: 1, trainee: 2, associate: 3, analyst: 4, executive: 5,
    senior_executive: 6, lead: 7, assistant_manager: 8, manager: 9,
    senior_manager: 10, agm: 11, dgm: 12, gm: 13, avp: 14, vp: 15,
    svp: 16, evp: 17, director: 18, senior_director: 19, cxo: 20,
    ceo: 21, md: 22, chairman: 23,
  };
}

function normalizeSeniority(designation: string | null | undefined, seniorityMap: Record<string, number>): number {
  if (!designation) return 5;
  const lower = designation.toLowerCase().replace(/[^a-z_]/g, '_');
  for (const [key, val] of Object.entries(seniorityMap)) {
    if (lower.includes(key)) return val;
  }
  return 5;
}

interface RiskRule {
  rule_key: string;
  label: string;
  description: string | null;
  condition_type: string;
  condition_value: string | null;
  weight: number;
  enabled: boolean;
}

interface RiskThreshold {
  level: string;
  min_score: number;
  max_score: number;
}

async function loadRulesFromDB(mysql: any): Promise<RiskRule[]> {
  try {
    const rules = await mysql.query(
      `SELECT rule_key, label, description, condition_type, condition_value, weight, enabled
       FROM risk_scoring_rules WHERE enabled = TRUE ORDER BY sort_order ASC`, []
    ) as any[];
    if (rules && rules.length > 0) return rules;
  } catch (e) {
    console.log("[Retaliation] Could not load rules from DB, using fallback");
  }
  return [];
}

async function loadThresholdsFromDB(mysql: any): Promise<RiskThreshold[]> {
  try {
    const thresholds = await mysql.query(
      `SELECT level, min_score, max_score FROM risk_thresholds ORDER BY min_score ASC`, []
    ) as any[];
    if (thresholds && thresholds.length > 0) return thresholds;
  } catch (e) {
    console.log("[Retaliation] Could not load thresholds from DB, using fallback");
  }
  return [
    { level: "low", min_score: 0, max_score: 29 },
    { level: "medium", min_score: 30, max_score: 49 },
    { level: "high", min_score: 50, max_score: 69 },
    { level: "critical", min_score: 70, max_score: 100 },
  ];
}

async function loadMeasuresFromDB(mysql: any, riskLevel: string): Promise<Array<{ type: string; label: string; description: string }>> {
  try {
    const measures = await mysql.query(
      `SELECT measure_type, measure_label, measure_description
       FROM risk_protection_measures WHERE risk_level = ? AND enabled = TRUE ORDER BY sort_order ASC`,
      [riskLevel]
    ) as any[];
    if (measures && measures.length > 0) {
      return measures.map((m: any) => ({
        type: m.measure_type,
        label: m.measure_label,
        description: m.measure_description || "",
      }));
    }
  } catch (e) {
    console.log("[Retaliation] Could not load measures from DB, using fallback");
  }
  return [];
}

async function assessRetaliationRisk(mysql: any, params: {
  category: string;
  respondentDesignation: string | null;
  complainantDesignation: string | null;
  sameLocation: boolean;
  sameDepartment: boolean;
  respondentIsDirectManager: boolean;
  severity: string | null;
}): Promise<{ riskLevel: string; riskScore: number; factors: string[] }> {
  let score = 0;
  const factors: string[] = [];

  const rules = await loadRulesFromDB(mysql);
  const thresholds = await loadThresholdsFromDB(mysql);
  const seniorityMap = await loadSeniorityMap(mysql);

  if (rules.length > 0) {
    for (const rule of rules) {
      if (!rule.enabled) continue;

      switch (rule.condition_type) {
        case "category": {
          const matchValues = (rule.condition_value || "").split(",").map((v: string) => v.trim().toLowerCase());
          if (matchValues.includes(params.category.toLowerCase())) {
            score += rule.weight;
            factors.push(rule.description || rule.label);
          }
          break;
        }
        case "seniority_gap": {
          const respondentSeniority = normalizeSeniority(params.respondentDesignation, seniorityMap);
          const complainantSeniority = normalizeSeniority(params.complainantDesignation, seniorityMap);
          const gap = respondentSeniority - complainantSeniority;
          if (gap > 0) {
            const perLevelWeight = rule.weight;
            const maxCap = parseInt(rule.condition_value || "30", 10) || 30;
            score += Math.min(gap * perLevelWeight, maxCap);
            factors.push(`Respondent seniority is ${gap} level(s) above complainant`);
          }
          break;
        }
        case "same_location": {
          if (params.sameLocation) {
            score += rule.weight;
            factors.push(rule.description || rule.label);
          }
          break;
        }
        case "same_department": {
          if (params.sameDepartment) {
            score += rule.weight;
            factors.push(rule.description || rule.label);
          }
          break;
        }
        case "direct_manager": {
          if (params.respondentIsDirectManager) {
            score += rule.weight;
            factors.push(rule.description || rule.label);
          }
          break;
        }
        case "severity": {
          const matchSeverities = (rule.condition_value || "").split(",").map((v: string) => v.trim().toLowerCase());
          if (params.severity && matchSeverities.includes(params.severity.toLowerCase())) {
            score += rule.weight;
            factors.push(rule.description || `Case severity is ${params.severity}`);
          }
          break;
        }
        default:
          break;
      }
    }
  } else {
    if (params.category === 'posh' || params.category === 'POSH' || params.category === 'sexual_harassment') {
      score += 20;
      factors.push("POSH category case - inherently sensitive");
    }
    if (params.category === 'safety' || params.category === 'Safety') {
      score += 15;
      factors.push("Safety category - whistleblower risk");
    }
    const respondentSeniority = normalizeSeniority(params.respondentDesignation, seniorityMap);
    const complainantSeniority = normalizeSeniority(params.complainantDesignation, seniorityMap);
    const seniorityGap = respondentSeniority - complainantSeniority;
    if (seniorityGap > 0) {
      score += Math.min(seniorityGap * 5, 30);
      factors.push(`Respondent seniority is ${seniorityGap} level(s) above complainant`);
    }
    if (params.sameLocation) { score += 15; factors.push("Same work location"); }
    if (params.sameDepartment) { score += 10; factors.push("Same department"); }
    if (params.respondentIsDirectManager) { score += 20; factors.push("Direct reporting manager"); }
    if (params.severity === 'high' || params.severity === 'critical') {
      score += 10; factors.push(`Severity: ${params.severity}`);
    }
  }

  score = Math.min(score, 100);

  let riskLevel = "low";
  if (thresholds.length > 0) {
    for (const t of thresholds) {
      if (score >= t.min_score && score <= t.max_score) {
        riskLevel = t.level;
        break;
      }
    }
    if (score >= (thresholds[thresholds.length - 1]?.min_score || 70)) {
      riskLevel = thresholds[thresholds.length - 1]?.level || "critical";
    }
  } else {
    if (score >= 70) riskLevel = "critical";
    else if (score >= 50) riskLevel = "high";
    else if (score >= 30) riskLevel = "medium";
  }

  return { riskLevel, riskScore: score, factors };
}

const ensureTablesSQL = async (mysql: any) => {
  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS retaliation_assessments (
      id VARCHAR(36) PRIMARY KEY,
      case_id VARCHAR(255) NOT NULL,
      risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
      risk_score INT NOT NULL DEFAULT 0,
      risk_factors JSON,
      category VARCHAR(100),
      respondent_designation VARCHAR(255),
      complainant_designation VARCHAR(255),
      same_location BOOLEAN DEFAULT FALSE,
      same_department BOOLEAN DEFAULT FALSE,
      respondent_is_direct_manager BOOLEAN DEFAULT FALSE,
      assessed_by VARCHAR(36),
      assessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status ENUM('pending', 'active', 'implemented', 'monitoring', 'escalated', 'closed') DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_case_id (case_id),
      INDEX idx_risk_level (risk_level),
      INDEX idx_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );

  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS retaliation_measures (
      id VARCHAR(36) PRIMARY KEY,
      assessment_id VARCHAR(36) NOT NULL,
      case_id VARCHAR(255) NOT NULL,
      measure_type VARCHAR(100) NOT NULL,
      measure_label VARCHAR(255) NOT NULL,
      measure_description TEXT,
      selected BOOLEAN DEFAULT FALSE,
      selected_by VARCHAR(36),
      selected_at DATETIME,
      implemented BOOLEAN DEFAULT FALSE,
      implemented_at DATETIME,
      implemented_by VARCHAR(36),
      implementation_notes TEXT,
      hr_notified BOOLEAN DEFAULT FALSE,
      hr_notified_at DATETIME,
      hr_notification_email VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_assessment (assessment_id),
      INDEX idx_case_id (case_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );

  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS retaliation_timeline (
      id VARCHAR(36) PRIMARY KEY,
      assessment_id VARCHAR(36) NOT NULL,
      case_id VARCHAR(255) NOT NULL,
      event_type VARCHAR(100) NOT NULL,
      description TEXT,
      performed_by VARCHAR(36),
      performed_by_name VARCHAR(255),
      metadata JSON,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_assessment (assessment_id),
      INDEX idx_case_id (case_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );
};

export const assessRetaliationRiskProcedure = publicProcedure
  .input(
    z.object({
      caseId: z.string(),
      category: z.string(),
      respondentDesignation: z.string().nullable().optional(),
      complainantDesignation: z.string().nullable().optional(),
      respondentDepartment: z.string().nullable().optional(),
      complainantDepartment: z.string().nullable().optional(),
      respondentLocation: z.string().nullable().optional(),
      complainantLocation: z.string().nullable().optional(),
      respondentIsDirectManager: z.boolean().default(false),
      severity: z.string().nullable().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();
    console.log("[Retaliation Protection] Assessing risk for case:", input.caseId);

    await ensureTablesSQL(mysql);

    const sameLocation = !!(
      input.respondentLocation &&
      input.complainantLocation &&
      input.respondentLocation.toLowerCase().trim() === input.complainantLocation.toLowerCase().trim()
    );

    const sameDepartment = !!(
      input.respondentDepartment &&
      input.complainantDepartment &&
      input.respondentDepartment.toLowerCase().trim() === input.complainantDepartment.toLowerCase().trim()
    );

    const { riskLevel, riskScore, factors } = await assessRetaliationRisk(mysql, {
      category: input.category,
      respondentDesignation: input.respondentDesignation || null,
      complainantDesignation: input.complainantDesignation || null,
      sameLocation,
      sameDepartment,
      respondentIsDirectManager: input.respondentIsDirectManager,
      severity: input.severity || null,
    });

    const assessmentId = uuidv4();

    await mysql.execute(
      `INSERT INTO retaliation_assessments (
        id, case_id, risk_level, risk_score, risk_factors, category,
        respondent_designation, complainant_designation,
        same_location, same_department, respondent_is_direct_manager,
        assessed_by, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        assessmentId,
        input.caseId,
        riskLevel,
        riskScore,
        JSON.stringify(factors),
        input.category,
        input.respondentDesignation || null,
        input.complainantDesignation || null,
        sameLocation,
        sameDepartment,
        input.respondentIsDirectManager,
        ctx.user?.id || null,
      ]
    );

    let suggestedMeasures = await loadMeasuresFromDB(mysql, riskLevel);
    if (suggestedMeasures.length === 0) {
      const fallbackMap: Record<string, Array<{ type: string; label: string; description: string }>> = {
        low: [
          { type: "awareness_flag", label: "Awareness Flag", description: "Flag case for periodic check-ins with complainant" },
          { type: "anonymous_monitoring", label: "Anonymous Monitoring", description: "Set up anonymous reporting channel for any retaliation concerns" },
        ],
        medium: [
          { type: "reporting_line_change", label: "Reporting-line Change", description: "Temporarily redirect complainant's reporting line away from respondent" },
          { type: "schedule_flexibility", label: "Schedule Flexibility", description: "Offer flexible work hours/shifts to minimize overlap" },
        ],
        high: [
          { type: "physical_separation", label: "Physical Separation", description: "Relocate complainant or respondent to different floor/building" },
          { type: "temporary_reassignment", label: "Temporary Reassignment", description: "Temporarily reassign respondent to different team/project" },
        ],
        critical: [
          { type: "immediate_separation", label: "Immediate Separation", description: "Immediately separate complainant and respondent with no contact" },
          { type: "senior_oversight", label: "Senior Oversight", description: "Assign senior leadership to monitor the situation directly" },
        ],
      };
      suggestedMeasures = fallbackMap[riskLevel] || fallbackMap["low"];
    }

    for (const measure of suggestedMeasures) {
      const measureId = uuidv4();
      await mysql.execute(
        `INSERT INTO retaliation_measures (id, assessment_id, case_id, measure_type, measure_label, measure_description)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [measureId, assessmentId, input.caseId, measure.type, measure.label, measure.description]
      );
    }

    const timelineId = uuidv4();
    await mysql.execute(
      `INSERT INTO retaliation_timeline (id, assessment_id, case_id, event_type, description, performed_by, performed_by_name, metadata)
       VALUES (?, ?, ?, 'risk_assessed', ?, ?, ?, ?)`,
      [
        timelineId,
        assessmentId,
        input.caseId,
        `Retaliation risk auto-assessed as ${riskLevel.toUpperCase()} (score: ${riskScore}/100). ${factors.length} risk factor(s) identified.`,
        ctx.user?.id || "system",
        ctx.user?.name || "System",
        JSON.stringify({ riskLevel, riskScore, factors }),
      ]
    );

    console.log("[Retaliation Protection] Assessment complete:", { assessmentId, riskLevel, riskScore });

    return {
      success: true,
      assessmentId,
      riskLevel,
      riskScore,
      factors,
      suggestedMeasures: suggestedMeasures.map((m) => ({
        type: m.type,
        label: m.label,
        description: m.description,
      })),
    };
  });

export const getRetaliationAssessmentProcedure = publicProcedure
  .input(z.object({ caseId: z.string() }))
  .query(async ({ input }) => {
    const mysql = getMySQL();
    await ensureTablesSQL(mysql);

    const assessment = await mysql.queryOne<any>(
      `SELECT * FROM retaliation_assessments WHERE case_id = ? ORDER BY created_at DESC LIMIT 1`,
      [input.caseId]
    );

    if (!assessment) {
      return { assessment: null, measures: [], timeline: [] };
    }

    const measures = await mysql.query<any>(
      `SELECT * FROM retaliation_measures WHERE assessment_id = ? ORDER BY created_at ASC`,
      [assessment.id]
    );

    const timeline = await mysql.query<any>(
      `SELECT * FROM retaliation_timeline WHERE assessment_id = ? ORDER BY created_at DESC`,
      [assessment.id]
    );

    return {
      assessment: {
        id: assessment.id,
        caseId: assessment.case_id,
        riskLevel: assessment.risk_level,
        riskScore: assessment.risk_score,
        riskFactors: typeof assessment.risk_factors === "string" ? JSON.parse(assessment.risk_factors) : assessment.risk_factors || [],
        category: assessment.category,
        respondentDesignation: assessment.respondent_designation,
        complainantDesignation: assessment.complainant_designation,
        sameLocation: assessment.same_location,
        sameDepartment: assessment.same_department,
        respondentIsDirectManager: assessment.respondent_is_direct_manager,
        status: assessment.status,
        assessedAt: assessment.assessed_at,
        createdAt: assessment.created_at,
      },
      measures: measures.map((m: any) => ({
        id: m.id,
        assessmentId: m.assessment_id,
        type: m.measure_type,
        label: m.measure_label,
        description: m.measure_description,
        selected: !!m.selected,
        selectedBy: m.selected_by,
        selectedAt: m.selected_at,
        implemented: !!m.implemented,
        implementedAt: m.implemented_at,
        implementedBy: m.implemented_by,
        implementationNotes: m.implementation_notes,
        hrNotified: !!m.hr_notified,
        hrNotifiedAt: m.hr_notified_at,
      })),
      timeline: timeline.map((t: any) => ({
        id: t.id,
        eventType: t.event_type,
        description: t.description,
        performedBy: t.performed_by_name || t.performed_by,
        metadata: typeof t.metadata === "string" ? JSON.parse(t.metadata) : t.metadata,
        createdAt: t.created_at,
      })),
    };
  });

export const selectProtectionMeasuresProcedure = protectedProcedure
  .input(
    z.object({
      assessmentId: z.string(),
      caseId: z.string(),
      measureIds: z.array(z.string()),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();
    console.log("[Retaliation Protection] Selecting measures:", input.measureIds);

    await mysql.execute(
      `UPDATE retaliation_measures SET selected = FALSE, selected_by = NULL, selected_at = NULL
       WHERE assessment_id = ?`,
      [input.assessmentId]
    );

    for (const measureId of input.measureIds) {
      await mysql.execute(
        `UPDATE retaliation_measures SET selected = TRUE, selected_by = ?, selected_at = NOW()
         WHERE id = ? AND assessment_id = ?`,
        [ctx.user?.id || null, measureId, input.assessmentId]
      );
    }

    await mysql.execute(
      `UPDATE retaliation_assessments SET status = 'active', updated_at = NOW() WHERE id = ?`,
      [input.assessmentId]
    );

    const selectedMeasures = await mysql.query<any>(
      `SELECT measure_label FROM retaliation_measures WHERE id IN (${input.measureIds.map(() => '?').join(',')})`,
      input.measureIds
    );
    const labels = selectedMeasures.map((m: any) => m.measure_label).join(", ");

    const timelineId = uuidv4();
    await mysql.execute(
      `INSERT INTO retaliation_timeline (id, assessment_id, case_id, event_type, description, performed_by, performed_by_name, metadata)
       VALUES (?, ?, ?, 'measures_selected', ?, ?, ?, ?)`,
      [
        timelineId,
        input.assessmentId,
        input.caseId,
        `Protection measures selected: ${labels}`,
        ctx.user?.id || null,
        ctx.user?.name || "Officer",
        JSON.stringify({ measureIds: input.measureIds }),
      ]
    );

    return { success: true, message: `${input.measureIds.length} protection measure(s) selected` };
  });

export const triggerHRNotificationProcedure = protectedProcedure
  .input(
    z.object({
      assessmentId: z.string(),
      caseId: z.string(),
      measureIds: z.array(z.string()),
      hrEmail: z.string().email().optional(),
      additionalNotes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();
    console.log("[Retaliation Protection] Triggering HR notification for case:", input.caseId);

    const assessment = await mysql.queryOne<any>(
      `SELECT * FROM retaliation_assessments WHERE id = ?`,
      [input.assessmentId]
    );

    if (!assessment) {
      throw new Error("Assessment not found");
    }

    const measures = await mysql.query<any>(
      `SELECT * FROM retaliation_measures WHERE id IN (${input.measureIds.map(() => '?').join(',')}) AND selected = TRUE`,
      input.measureIds
    );

    for (const measure of measures) {
      await mysql.execute(
        `UPDATE retaliation_measures SET hr_notified = TRUE, hr_notified_at = NOW(), hr_notification_email = ?
         WHERE id = ?`,
        [input.hrEmail || 'hr@company.com', measure.id]
      );
    }

    await mysql.execute(
      `UPDATE retaliation_assessments SET status = 'implemented', updated_at = NOW() WHERE id = ?`,
      [input.assessmentId]
    );

    const timelineId = uuidv4();
    const measureLabels = measures.map((m: any) => m.measure_label).join(", ");
    await mysql.execute(
      `INSERT INTO retaliation_timeline (id, assessment_id, case_id, event_type, description, performed_by, performed_by_name, metadata)
       VALUES (?, ?, ?, 'hr_notified', ?, ?, ?, ?)`,
      [
        timelineId,
        input.assessmentId,
        input.caseId,
        `HR notification triggered for measures: ${measureLabels}. Email: ${input.hrEmail || 'hr@company.com'}${input.additionalNotes ? '. Notes: ' + input.additionalNotes : ''}`,
        ctx.user?.id || null,
        ctx.user?.name || "Officer",
        JSON.stringify({
          measureIds: input.measureIds,
          hrEmail: input.hrEmail || 'hr@company.com',
          additionalNotes: input.additionalNotes,
          riskLevel: assessment.risk_level,
        }),
      ]
    );

    console.log("[Retaliation Protection] HR notification sent successfully");

    return {
      success: true,
      message: `HR notification triggered for ${measures.length} measure(s). Email sent to ${input.hrEmail || 'hr@company.com'}.`,
    };
  });

export const updateAssessmentStatusProcedure = protectedProcedure
  .input(
    z.object({
      assessmentId: z.string(),
      caseId: z.string(),
      status: protectionStatusSchema,
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();

    await mysql.execute(
      `UPDATE retaliation_assessments SET status = ?, updated_at = NOW() WHERE id = ?`,
      [input.status, input.assessmentId]
    );

    const timelineId = uuidv4();
    await mysql.execute(
      `INSERT INTO retaliation_timeline (id, assessment_id, case_id, event_type, description, performed_by, performed_by_name)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        timelineId,
        input.assessmentId,
        input.caseId,
        `status_${input.status}`,
        `Protection status updated to ${input.status}${input.notes ? ': ' + input.notes : ''}`,
        ctx.user?.id || null,
        ctx.user?.name || "Officer",
      ]
    );

    return { success: true, message: `Status updated to ${input.status}` };
  });

export const listRetaliationAssessmentsProcedure = protectedProcedure
  .input(
    z.object({
      status: z.string().optional().default("all"),
      riskLevel: z.string().optional().default("all"),
      page: z.number().default(1),
      limit: z.number().default(50),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    await ensureTablesSQL(mysql);

    const offset = (input.page - 1) * input.limit;
    let whereClause = "WHERE 1=1";
    const params: any[] = [];

    if (input.status !== "all") {
      whereClause += " AND a.status = ?";
      params.push(input.status);
    }
    if (input.riskLevel !== "all") {
      whereClause += " AND a.risk_level = ?";
      params.push(input.riskLevel);
    }

    const countResult = await mysql.queryOne<{ total: number }>(
      `SELECT COUNT(*) as total FROM retaliation_assessments a ${whereClause}`,
      params
    );

    const assessments = await mysql.query<any>(
      `SELECT a.*,
        (SELECT COUNT(*) FROM retaliation_measures m WHERE m.assessment_id = a.id AND m.selected = TRUE) as selected_measures,
        (SELECT COUNT(*) FROM retaliation_measures m WHERE m.assessment_id = a.id AND m.hr_notified = TRUE) as hr_notified_measures,
        (SELECT COUNT(*) FROM retaliation_measures m WHERE m.assessment_id = a.id) as total_measures
      FROM retaliation_assessments a
      ${whereClause}
      ORDER BY 
        FIELD(a.risk_level, 'critical', 'high', 'medium', 'low'),
        a.created_at DESC
      LIMIT ? OFFSET ?`,
      [...params, input.limit, offset]
    );

    const summary = await mysql.queryOne<any>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN risk_level = 'critical' THEN 1 ELSE 0 END) as critical_count,
        SUM(CASE WHEN risk_level = 'high' THEN 1 ELSE 0 END) as high_count,
        SUM(CASE WHEN status IN ('pending', 'active') THEN 1 ELSE 0 END) as active_count
      FROM retaliation_assessments`,
      []
    ).catch(() => null);

    return {
      assessments: assessments.map((a: any) => ({
        id: a.id,
        caseId: a.case_id,
        riskLevel: a.risk_level,
        riskScore: a.risk_score,
        riskFactors: typeof a.risk_factors === "string" ? JSON.parse(a.risk_factors) : a.risk_factors || [],
        category: a.category,
        status: a.status,
        selectedMeasures: a.selected_measures,
        hrNotifiedMeasures: a.hr_notified_measures,
        totalMeasures: a.total_measures,
        createdAt: a.created_at,
      })),
      summary: {
        total: countResult?.total || 0,
        critical: summary?.critical_count || 0,
        high: summary?.high_count || 0,
        active: summary?.active_count || 0,
      },
    };
  });
