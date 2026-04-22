import { userProcedure } from "../../../create-context";
import { getMySQL } from "@/backend/db/mysql-client";

const POLICY_SEQUENCE = [
  'posh',
  //'safety',
  'code-of-conduct',
  'gifts-hospitality',
  'whistle-blower',
];

const POLICY_LABELS: Record<string, string> = {
  'posh': 'POSH Policy',
  //'safety': 'Safety Policy',
  'code-of-conduct': 'Code of Conduct',
  'gifts-hospitality': 'Gifts & Hospitality',
  'whistle-blower': 'Whistle Blower',
};

export const getPolicyProgressProcedure = userProcedure
  .query(async ({ ctx }) => {
    const mysql = getMySQL();
    const userId = ctx.user.id;

    console.log("[PolicyProgress] Fetching progress for user:", userId);

    const progress = await mysql.query<{
      training_type: string;
      quiz_passed: boolean;
      completion_percentage: number;
      quiz_passed_at: string | null;
    }>(
      `SELECT training_type, quiz_passed, completion_percentage, quiz_passed_at
       FROM user_training_progress
       WHERE user_id = ?`,
      [userId]
    );

    const bestScores = await mysql.query<{
      training_type: string;
      best_score: number;
    }>(
      `SELECT training_type, MAX(score) as best_score
       FROM quiz_attempts
       WHERE user_id = ? AND passed = TRUE
       GROUP BY training_type`,
      [userId]
    );

    const scoreMap: Record<string, number> = {};
    bestScores.forEach((s) => {
      scoreMap[s.training_type] = s.best_score;
    });

    const progressMap: Record<string, { passed: boolean; score: number; passedAt: string | null }> = {};
    progress.forEach((p) => {
      progressMap[p.training_type] = {
        passed: !!p.quiz_passed,
        score: scoreMap[p.training_type] ?? 0,
        passedAt: p.quiz_passed_at,
      };
    });

    const policyProgress = POLICY_SEQUENCE.map((policyId, index) => {
      const p = progressMap[policyId];
      const passed = p?.passed ?? false;
      const score = p?.score ?? 0;

      let unlocked = false;
      if (index === 0) {
        unlocked = true;
      } else {
        const prevPolicy = POLICY_SEQUENCE[index - 1];
        const prevProgress = progressMap[prevPolicy];
        unlocked = prevProgress?.passed === true && (prevProgress?.score ?? 0) >= 80;
      }

      return {
        policyId,
        label: POLICY_LABELS[policyId] ?? policyId,
        index,
        unlocked,
        passed,
        score,
        passedAt: p?.passedAt ?? null,
      };
    });

    const allPassed = policyProgress.every((p) => p.passed && p.score >= 80);

    const currentPolicyIndex = policyProgress.findIndex((p) => !p.passed || p.score < 80);
    const currentPolicy = currentPolicyIndex >= 0 ? POLICY_SEQUENCE[currentPolicyIndex] : null;

    const completedCount = policyProgress.filter((p) => p.passed && p.score >= 80).length;

    console.log("[PolicyProgress] Result:", {
      allPassed,
      currentPolicy,
      completedCount,
      total: POLICY_SEQUENCE.length,
    });

    return {
      policies: policyProgress,
      allPoliciesPassed: allPassed,
      currentPolicy,
      completedCount,
      totalPolicies: POLICY_SEQUENCE.length,
      policySequence: POLICY_SEQUENCE,
    };
  });

export { POLICY_SEQUENCE, POLICY_LABELS };
