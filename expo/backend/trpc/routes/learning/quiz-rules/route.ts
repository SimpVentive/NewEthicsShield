import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { userProcedure } from "../../../create-context";
import { getMySQL } from "@/backend/db/mysql-client";
import { POLICY_SEQUENCE, POLICY_LABELS } from "../get-policy-progress/route";

export const DEFAULT_PASS_THRESHOLD = 80;
export const DEFAULT_MAX_ATTEMPTS = 1;

// Roles that can open the admin area (same list the admin login accepts)
const ADMIN_ROLES = ["admin", "super_admin", "ICC_member", "hr_admin"];

const adminProcedure = userProcedure.use(({ ctx, next }) => {
  if (!ADMIN_ROLES.includes(ctx.user.role)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  }
  return next();
});

// Rules for one policy. Falls back to the defaults if no row exists yet.
export async function getQuizRule(trainingType: string) {
  const mysql = getMySQL();
  const row = await mysql.queryOne<{ pass_threshold: number; max_attempts: number }>(
    `SELECT pass_threshold, max_attempts FROM quiz_policy_settings WHERE training_type = ?`,
    [trainingType]
  );
  return {
    passThreshold: row?.pass_threshold ?? DEFAULT_PASS_THRESHOLD,
    maxAttempts: row?.max_attempts ?? DEFAULT_MAX_ATTEMPTS,
  };
}

// What the logged-in user sees on the quiz start screen
export const getMyQuizRuleProcedure = userProcedure
  .input(z.object({ trainingType: z.string() }))
  .query(async ({ input, ctx }) => {
    const mysql = getMySQL();
    const rule = await getQuizRule(input.trainingType);

    const used = await mysql.queryOne<{ used: number }>(
      `SELECT COUNT(*) AS used FROM quiz_attempts WHERE user_id = ? AND training_type = ?`,
      [ctx.user.id, input.trainingType]
    );
    const attemptsUsed = Number(used?.used ?? 0);

    return {
      passThreshold: rule.passThreshold,
      maxAttempts: rule.maxAttempts,
      attemptsUsed,
      attemptsLeft: Math.max(0, rule.maxAttempts - attemptsUsed),
    };
  });

// Admin: all policies with their current rules
export const getQuizRulesProcedure = adminProcedure.query(async () => {
  const rules = await Promise.all(
    POLICY_SEQUENCE.map(async (trainingType) => ({
      trainingType,
      label: POLICY_LABELS[trainingType] ?? trainingType,
      ...(await getQuizRule(trainingType)),
    }))
  );
  return { rules };
});

// Admin: save rules for one or more policies
export const updateQuizRulesProcedure = adminProcedure
  .input(
    z.object({
      rules: z.array(
        z.object({
          trainingType: z.string().refine((t) => POLICY_SEQUENCE.includes(t), "Unknown policy"),
          passThreshold: z.number().int().min(0).max(100),
          maxAttempts: z.number().int().min(1).max(50),
        })
      ).min(1),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const mysql = getMySQL();

    for (const rule of input.rules) {
      await mysql.execute(
        `INSERT INTO quiz_policy_settings (training_type, pass_threshold, max_attempts)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE pass_threshold = VALUES(pass_threshold), max_attempts = VALUES(max_attempts)`,
        [rule.trainingType, rule.passThreshold, rule.maxAttempts]
      );
    }

    console.log("[QuizRules] Updated by", ctx.user.id, input.rules);
    return { success: true, updated: input.rules.length };
  });
