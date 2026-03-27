import { protectedProcedure, publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../db/mysql-client";
import { v4 as uuidv4 } from "uuid";

const ensureRiskConfigTables = async (mysql: any) => {
  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS risk_scoring_rules (
      id VARCHAR(36) PRIMARY KEY,
      rule_key VARCHAR(100) NOT NULL UNIQUE,
      label VARCHAR(255) NOT NULL,
      description TEXT,
      condition_type ENUM('category', 'seniority_gap', 'same_location', 'same_department', 'direct_manager', 'severity', 'custom') NOT NULL,
      condition_value VARCHAR(255),
      weight INT NOT NULL DEFAULT 10,
      enabled BOOLEAN DEFAULT TRUE,
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_enabled (enabled),
      INDEX idx_sort (sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );

  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS risk_thresholds (
      id VARCHAR(36) PRIMARY KEY,
      level VARCHAR(20) NOT NULL UNIQUE,
      min_score INT NOT NULL,
      max_score INT NOT NULL,
      color VARCHAR(20) DEFAULT '#6b7280',
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );

  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS risk_protection_measures (
      id VARCHAR(36) PRIMARY KEY,
      risk_level VARCHAR(20) NOT NULL,
      measure_type VARCHAR(100) NOT NULL,
      measure_label VARCHAR(255) NOT NULL,
      measure_description TEXT,
      enabled BOOLEAN DEFAULT TRUE,
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_risk_level (risk_level),
      INDEX idx_enabled (enabled)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );

  await mysql.execute(
    `CREATE TABLE IF NOT EXISTS risk_seniority_levels (
      id VARCHAR(36) PRIMARY KEY,
      designation_key VARCHAR(100) NOT NULL UNIQUE,
      label VARCHAR(255) NOT NULL,
      numeric_level INT NOT NULL DEFAULT 5,
      sort_order INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_level (numeric_level)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    []
  );
};

const DEFAULT_RULES = [
  { rule_key: "category_posh", label: "POSH Category Case", description: "Case falls under POSH/sexual harassment category — inherently sensitive", condition_type: "category", condition_value: "posh,POSH,sexual_harassment", weight: 20, sort_order: 1 },
  { rule_key: "category_safety", label: "Safety Category Case", description: "Case falls under safety category — whistleblower risk", condition_type: "category", condition_value: "safety,Safety", weight: 15, sort_order: 2 },
  { rule_key: "seniority_gap", label: "Respondent Seniority Higher", description: "Respondent has higher seniority than complainant. Weight multiplied by gap levels (capped at 30).", condition_type: "seniority_gap", condition_value: "5", weight: 5, sort_order: 3 },
  { rule_key: "same_location", label: "Same Work Location", description: "Complainant and respondent share the same physical work location", condition_type: "same_location", condition_value: null, weight: 15, sort_order: 4 },
  { rule_key: "same_department", label: "Same Department", description: "Complainant and respondent are in the same department", condition_type: "same_department", condition_value: null, weight: 10, sort_order: 5 },
  { rule_key: "direct_manager", label: "Direct Reporting Manager", description: "Respondent is the complainant's direct reporting manager", condition_type: "direct_manager", condition_value: null, weight: 20, sort_order: 6 },
  { rule_key: "severity_high", label: "High/Critical Severity", description: "Case severity is marked as high or critical", condition_type: "severity", condition_value: "high,critical", weight: 10, sort_order: 7 },
];

const DEFAULT_THRESHOLDS = [
  { level: "low", min_score: 0, max_score: 29, color: "#10b981", sort_order: 1 },
  { level: "medium", min_score: 30, max_score: 49, color: "#f59e0b", sort_order: 2 },
  { level: "high", min_score: 50, max_score: 69, color: "#ef4444", sort_order: 3 },
  { level: "critical", min_score: 70, max_score: 100, color: "#dc2626", sort_order: 4 },
];

const DEFAULT_SENIORITY = [
  { designation_key: "intern", label: "Intern", numeric_level: 1 },
  { designation_key: "trainee", label: "Trainee", numeric_level: 2 },
  { designation_key: "associate", label: "Associate", numeric_level: 3 },
  { designation_key: "analyst", label: "Analyst", numeric_level: 4 },
  { designation_key: "executive", label: "Executive", numeric_level: 5 },
  { designation_key: "senior_executive", label: "Senior Executive", numeric_level: 6 },
  { designation_key: "lead", label: "Lead", numeric_level: 7 },
  { designation_key: "assistant_manager", label: "Assistant Manager", numeric_level: 8 },
  { designation_key: "manager", label: "Manager", numeric_level: 9 },
  { designation_key: "senior_manager", label: "Senior Manager", numeric_level: 10 },
  { designation_key: "agm", label: "AGM", numeric_level: 11 },
  { designation_key: "dgm", label: "DGM", numeric_level: 12 },
  { designation_key: "gm", label: "GM", numeric_level: 13 },
  { designation_key: "avp", label: "AVP", numeric_level: 14 },
  { designation_key: "vp", label: "VP", numeric_level: 15 },
  { designation_key: "svp", label: "SVP", numeric_level: 16 },
  { designation_key: "evp", label: "EVP", numeric_level: 17 },
  { designation_key: "director", label: "Director", numeric_level: 18 },
  { designation_key: "senior_director", label: "Senior Director", numeric_level: 19 },
  { designation_key: "cxo", label: "CXO", numeric_level: 20 },
  { designation_key: "ceo", label: "CEO", numeric_level: 21 },
  { designation_key: "md", label: "MD", numeric_level: 22 },
  { designation_key: "chairman", label: "Chairman", numeric_level: 23 },
];

const DEFAULT_MEASURES: Array<{ risk_level: string; measure_type: string; measure_label: string; measure_description: string }> = [
  { risk_level: "low", measure_type: "awareness_flag", measure_label: "Awareness Flag", measure_description: "Flag case for periodic check-ins with complainant" },
  { risk_level: "low", measure_type: "anonymous_monitoring", measure_label: "Anonymous Monitoring", measure_description: "Set up anonymous reporting channel for any retaliation concerns" },
  { risk_level: "medium", measure_type: "reporting_line_change", measure_label: "Reporting-line Change", measure_description: "Temporarily redirect complainant's reporting line away from respondent" },
  { risk_level: "medium", measure_type: "schedule_flexibility", measure_label: "Schedule Flexibility", measure_description: "Offer flexible work hours/shifts to minimize overlap" },
  { risk_level: "medium", measure_type: "confidential_check_ins", measure_label: "Confidential Check-ins", measure_description: "Weekly confidential check-ins with complainant by ICC member" },
  { risk_level: "medium", measure_type: "performance_freeze", measure_label: "Performance Review Freeze", measure_description: "Freeze complainant's performance reviews by respondent during investigation" },
  { risk_level: "high", measure_type: "physical_separation", measure_label: "Physical Separation", measure_description: "Relocate complainant or respondent to different floor/building" },
  { risk_level: "high", measure_type: "temporary_reassignment", measure_label: "Temporary Reassignment", measure_description: "Temporarily reassign respondent to different team/project" },
  { risk_level: "high", measure_type: "communication_restriction", measure_label: "Communication Restriction", measure_description: "Restrict direct communication between parties; route through ICC" },
  { risk_level: "high", measure_type: "witness_protection", measure_label: "Witness Protection", measure_description: "Extend protection measures to identified witnesses" },
  { risk_level: "critical", measure_type: "immediate_separation", measure_label: "Immediate Separation", measure_description: "Immediately separate complainant and respondent with no contact" },
  { risk_level: "critical", measure_type: "senior_oversight", measure_label: "Senior Oversight", measure_description: "Assign senior leadership to monitor the situation directly" },
  { risk_level: "critical", measure_type: "administrative_leave", measure_label: "Administrative Leave (Respondent)", measure_description: "Place respondent on administrative leave pending investigation" },
  { risk_level: "critical", measure_type: "legal_counsel", measure_label: "Legal Counsel Access", measure_description: "Provide complainant access to legal counsel at company expense" },
  { risk_level: "critical", measure_type: "external_ombudsman", measure_label: "External Ombudsman", measure_description: "Engage external ombudsman for independent oversight" },
];

async function seedDefaults(mysql: any) {
  const existingRules = await mysql.queryOne(
    `SELECT COUNT(*) as cnt FROM risk_scoring_rules`, []
  ) as any;
  if (!existingRules || existingRules.cnt === 0) {
    console.log("[RiskConfig] Seeding default rules...");
    for (const rule of DEFAULT_RULES) {
      await mysql.execute(
        `INSERT IGNORE INTO risk_scoring_rules (id, rule_key, label, description, condition_type, condition_value, weight, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [uuidv4(), rule.rule_key, rule.label, rule.description, rule.condition_type, rule.condition_value, rule.weight, rule.sort_order]
      );
    }
  }

  const existingThresholds = await mysql.queryOne(
    `SELECT COUNT(*) as cnt FROM risk_thresholds`, []
  ) as any;
  if (!existingThresholds || existingThresholds.cnt === 0) {
    console.log("[RiskConfig] Seeding default thresholds...");
    for (const t of DEFAULT_THRESHOLDS) {
      await mysql.execute(
        `INSERT IGNORE INTO risk_thresholds (id, level, min_score, max_score, color, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), t.level, t.min_score, t.max_score, t.color, t.sort_order]
      );
    }
  }

  const existingSeniority = await mysql.queryOne(
    `SELECT COUNT(*) as cnt FROM risk_seniority_levels`, []
  ) as any;
  if (!existingSeniority || existingSeniority.cnt === 0) {
    console.log("[RiskConfig] Seeding default seniority levels...");
    for (let i = 0; i < DEFAULT_SENIORITY.length; i++) {
      const s = DEFAULT_SENIORITY[i];
      await mysql.execute(
        `INSERT IGNORE INTO risk_seniority_levels (id, designation_key, label, numeric_level, sort_order)
         VALUES (?, ?, ?, ?, ?)`,
        [uuidv4(), s.designation_key, s.label, s.numeric_level, i + 1]
      );
    }
  }

  const existingMeasures = await mysql.queryOne(
    `SELECT COUNT(*) as cnt FROM risk_protection_measures`, []
  ) as any;
  if (!existingMeasures || existingMeasures.cnt === 0) {
    console.log("[RiskConfig] Seeding default protection measures...");
    for (let i = 0; i < DEFAULT_MEASURES.length; i++) {
      const m = DEFAULT_MEASURES[i];
      await mysql.execute(
        `INSERT IGNORE INTO risk_protection_measures (id, risk_level, measure_type, measure_label, measure_description, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uuidv4(), m.risk_level, m.measure_type, m.measure_label, m.measure_description, i + 1]
      );
    }
  }
}

export const getRiskConfigProcedure = publicProcedure
  .query(async () => {
    const mysql = getMySQL();
    await ensureRiskConfigTables(mysql);
    await seedDefaults(mysql);

    const rules = await mysql.query<any>(
      `SELECT * FROM risk_scoring_rules ORDER BY sort_order ASC`, []
    );
    const thresholds = await mysql.query<any>(
      `SELECT * FROM risk_thresholds ORDER BY sort_order ASC`, []
    );
    const seniorityLevels = await mysql.query<any>(
      `SELECT * FROM risk_seniority_levels ORDER BY numeric_level ASC`, []
    );
    const measures = await mysql.query<any>(
      `SELECT * FROM risk_protection_measures ORDER BY risk_level, sort_order ASC`, []
    );

    return {
      rules: rules.map((r: any) => ({
        id: r.id,
        ruleKey: r.rule_key,
        label: r.label,
        description: r.description,
        conditionType: r.condition_type,
        conditionValue: r.condition_value,
        weight: r.weight,
        enabled: !!r.enabled,
        sortOrder: r.sort_order,
      })),
      thresholds: thresholds.map((t: any) => ({
        id: t.id,
        level: t.level,
        minScore: t.min_score,
        maxScore: t.max_score,
        color: t.color,
        sortOrder: t.sort_order,
      })),
      seniorityLevels: seniorityLevels.map((s: any) => ({
        id: s.id,
        designationKey: s.designation_key,
        label: s.label,
        numericLevel: s.numeric_level,
        sortOrder: s.sort_order,
      })),
      measures: measures.map((m: any) => ({
        id: m.id,
        riskLevel: m.risk_level,
        measureType: m.measure_type,
        measureLabel: m.measure_label,
        measureDescription: m.measure_description,
        enabled: !!m.enabled,
        sortOrder: m.sort_order,
      })),
    };
  });

export const updateRiskRuleProcedure = protectedProcedure
  .input(z.object({
    id: z.string(),
    label: z.string().optional(),
    description: z.string().optional(),
    conditionValue: z.string().nullable().optional(),
    weight: z.number().min(0).max(100).optional(),
    enabled: z.boolean().optional(),
    sortOrder: z.number().optional(),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const sets: string[] = [];
    const params: any[] = [];

    if (input.label !== undefined) { sets.push("label = ?"); params.push(input.label); }
    if (input.description !== undefined) { sets.push("description = ?"); params.push(input.description); }
    if (input.conditionValue !== undefined) { sets.push("condition_value = ?"); params.push(input.conditionValue); }
    if (input.weight !== undefined) { sets.push("weight = ?"); params.push(input.weight); }
    if (input.enabled !== undefined) { sets.push("enabled = ?"); params.push(input.enabled); }
    if (input.sortOrder !== undefined) { sets.push("sort_order = ?"); params.push(input.sortOrder); }

    if (sets.length === 0) return { success: true };

    params.push(input.id);
    await mysql.execute(
      `UPDATE risk_scoring_rules SET ${sets.join(", ")}, updated_at = NOW() WHERE id = ?`,
      params
    );
    console.log("[RiskConfig] Rule updated:", input.id);
    return { success: true };
  });

export const addRiskRuleProcedure = protectedProcedure
  .input(z.object({
    ruleKey: z.string(),
    label: z.string(),
    description: z.string().optional(),
    conditionType: z.enum(["category", "seniority_gap", "same_location", "same_department", "direct_manager", "severity", "custom"]),
    conditionValue: z.string().nullable().optional(),
    weight: z.number().min(0).max(100).default(10),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const id = uuidv4();
    const maxOrder = await mysql.queryOne<{ mx: number }>(
      `SELECT COALESCE(MAX(sort_order), 0) as mx FROM risk_scoring_rules`, []
    );
    await mysql.execute(
      `INSERT INTO risk_scoring_rules (id, rule_key, label, description, condition_type, condition_value, weight, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, input.ruleKey, input.label, input.description || null, input.conditionType, input.conditionValue || null, input.weight, (maxOrder?.mx || 0) + 1]
    );
    console.log("[RiskConfig] Rule added:", id);
    return { success: true, id };
  });

export const deleteRiskRuleProcedure = protectedProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    await mysql.execute(`DELETE FROM risk_scoring_rules WHERE id = ?`, [input.id]);
    console.log("[RiskConfig] Rule deleted:", input.id);
    return { success: true };
  });

export const updateThresholdProcedure = protectedProcedure
  .input(z.object({
    id: z.string(),
    minScore: z.number().min(0).max(100).optional(),
    maxScore: z.number().min(0).max(100).optional(),
    color: z.string().optional(),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const sets: string[] = [];
    const params: any[] = [];

    if (input.minScore !== undefined) { sets.push("min_score = ?"); params.push(input.minScore); }
    if (input.maxScore !== undefined) { sets.push("max_score = ?"); params.push(input.maxScore); }
    if (input.color !== undefined) { sets.push("color = ?"); params.push(input.color); }

    if (sets.length === 0) return { success: true };

    params.push(input.id);
    await mysql.execute(
      `UPDATE risk_thresholds SET ${sets.join(", ")}, updated_at = NOW() WHERE id = ?`,
      params
    );
    console.log("[RiskConfig] Threshold updated:", input.id);
    return { success: true };
  });

export const updateMeasureConfigProcedure = protectedProcedure
  .input(z.object({
    id: z.string(),
    measureLabel: z.string().optional(),
    measureDescription: z.string().optional(),
    enabled: z.boolean().optional(),
    riskLevel: z.string().optional(),
    sortOrder: z.number().optional(),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const sets: string[] = [];
    const params: any[] = [];

    if (input.measureLabel !== undefined) { sets.push("measure_label = ?"); params.push(input.measureLabel); }
    if (input.measureDescription !== undefined) { sets.push("measure_description = ?"); params.push(input.measureDescription); }
    if (input.enabled !== undefined) { sets.push("enabled = ?"); params.push(input.enabled); }
    if (input.riskLevel !== undefined) { sets.push("risk_level = ?"); params.push(input.riskLevel); }
    if (input.sortOrder !== undefined) { sets.push("sort_order = ?"); params.push(input.sortOrder); }

    if (sets.length === 0) return { success: true };

    params.push(input.id);
    await mysql.execute(
      `UPDATE risk_protection_measures SET ${sets.join(", ")}, updated_at = NOW() WHERE id = ?`,
      params
    );
    console.log("[RiskConfig] Measure updated:", input.id);
    return { success: true };
  });

export const addMeasureConfigProcedure = protectedProcedure
  .input(z.object({
    riskLevel: z.string(),
    measureType: z.string(),
    measureLabel: z.string(),
    measureDescription: z.string().optional(),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const id = uuidv4();
    const maxOrder = await mysql.queryOne<{ mx: number }>(
      `SELECT COALESCE(MAX(sort_order), 0) as mx FROM risk_protection_measures WHERE risk_level = ?`,
      [input.riskLevel]
    );
    await mysql.execute(
      `INSERT INTO risk_protection_measures (id, risk_level, measure_type, measure_label, measure_description, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, input.riskLevel, input.measureType, input.measureLabel, input.measureDescription || null, (maxOrder?.mx || 0) + 1]
    );
    console.log("[RiskConfig] Measure added:", id);
    return { success: true, id };
  });

export const deleteMeasureConfigProcedure = protectedProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    await mysql.execute(`DELETE FROM risk_protection_measures WHERE id = ?`, [input.id]);
    console.log("[RiskConfig] Measure deleted:", input.id);
    return { success: true };
  });

export const updateSeniorityLevelProcedure = protectedProcedure
  .input(z.object({
    id: z.string(),
    label: z.string().optional(),
    numericLevel: z.number().min(1).max(50).optional(),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const sets: string[] = [];
    const params: any[] = [];

    if (input.label !== undefined) { sets.push("label = ?"); params.push(input.label); }
    if (input.numericLevel !== undefined) { sets.push("numeric_level = ?"); params.push(input.numericLevel); }

    if (sets.length === 0) return { success: true };

    params.push(input.id);
    await mysql.execute(
      `UPDATE risk_seniority_levels SET ${sets.join(", ")}, updated_at = NOW() WHERE id = ?`,
      params
    );
    console.log("[RiskConfig] Seniority level updated:", input.id);
    return { success: true };
  });

export const addSeniorityLevelProcedure = protectedProcedure
  .input(z.object({
    designationKey: z.string(),
    label: z.string(),
    numericLevel: z.number().min(1).max(50),
  }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    const id = uuidv4();
    const maxOrder = await mysql.queryOne<{ mx: number }>(
      `SELECT COALESCE(MAX(sort_order), 0) as mx FROM risk_seniority_levels`, []
    );
    await mysql.execute(
      `INSERT INTO risk_seniority_levels (id, designation_key, label, numeric_level, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
      [id, input.designationKey, input.label, input.numericLevel, (maxOrder?.mx || 0) + 1]
    );
    console.log("[RiskConfig] Seniority level added:", id);
    return { success: true, id };
  });

export const deleteSeniorityLevelProcedure = protectedProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    await mysql.execute(`DELETE FROM risk_seniority_levels WHERE id = ?`, [input.id]);
    console.log("[RiskConfig] Seniority level deleted:", input.id);
    return { success: true };
  });

export const resetToDefaultsProcedure = protectedProcedure
  .mutation(async () => {
    const mysql = getMySQL();
    console.log("[RiskConfig] Resetting to defaults...");

    await mysql.execute(`DELETE FROM risk_scoring_rules`, []);
    await mysql.execute(`DELETE FROM risk_thresholds`, []);
    await mysql.execute(`DELETE FROM risk_seniority_levels`, []);
    await mysql.execute(`DELETE FROM risk_protection_measures`, []);

    await seedDefaults(mysql);

    console.log("[RiskConfig] Reset complete");
    return { success: true, message: "All risk scoring configuration reset to defaults" };
  });
