import { userProcedure } from "../../../create-context";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getMySQL } from "@/backend/db/mysql-client";
import { randomUUID } from "crypto";
import { POLICY_SEQUENCE, POLICY_LABELS } from "../get-policy-progress/route";
import { getQuizRule } from "../quiz-rules/route";

export const submitQuizProcedure = userProcedure
  .input(
    z.object({
      trainingType: z.string(),
      answers: z.record(z.string(), z.number()),
      score: z.number(),
      timeTaken: z.number(),
      totalQuestions: z.number(),
      correctAnswers: z.number(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log("Submitting quiz for user:", ctx.user?.id, "Training Type:", input.trainingType);
    const mysql = getMySQL();
    const userId = ctx.user.id;

    // Admin-set rules for this policy: pass percentage and number of attempts
    const rule = await getQuizRule(input.trainingType);
    const usedRow = await mysql.queryOne<{ used: number }>(
      `SELECT COUNT(*) AS used FROM quiz_attempts WHERE user_id = ? AND training_type = ?`,
      [userId, input.trainingType]
    );
    if (Number(usedRow?.used ?? 0) >= rule.maxAttempts) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `You have used all ${rule.maxAttempts} attempt(s) for this policy. Please contact your administrator.`,
      });
    }

    const passed = input.score >= rule.passThreshold;

    const id = randomUUID();

    await mysql.queryOne<{ id: string }>(
      `INSERT INTO quiz_attempts
      (id, user_id, training_type, answers, score, time_taken, total_questions, correct_answers, passed)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        userId,
        input.trainingType,
        JSON.stringify(input.answers),  // proper JSON
        input.score,
        input.timeTaken,
        input.totalQuestions,
        input.correctAnswers,
        passed,
      ]
    );


    const currentPolicyIndex = POLICY_SEQUENCE.indexOf(input.trainingType);
    const currentPolicyLabel = POLICY_LABELS[input.trainingType] ?? input.trainingType;
    const nextPolicyId = currentPolicyIndex >= 0 && currentPolicyIndex < POLICY_SEQUENCE.length - 1
      ? POLICY_SEQUENCE[currentPolicyIndex + 1]
      : null;
    const nextPolicyLabel = nextPolicyId ? (POLICY_LABELS[nextPolicyId] ?? nextPolicyId) : null;

    if (passed) {
      const certificateNumber = `${input.trainingType.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      const cid = randomUUID();
      await mysql.queryOne<{ id: string }>(
        `INSERT INTO training_certificates
         (id, certificate_number, user_id, training_type, quiz_attempt_id, score, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          cid,
          certificateNumber,
          userId,
          input.trainingType,
          id,
          input.score,
          expiresAt.toISOString().split('T')[0],
        ]
      );

      await mysql.execute(
        `INSERT INTO user_training_progress
         (id, user_id, training_type, quiz_passed, quiz_passed_at, certificate_issued, certificate_issued_at, completion_percentage)
         VALUES (UUID(), ?, ?, TRUE, NOW(), TRUE, NOW(), 100)
         ON DUPLICATE KEY UPDATE
         quiz_passed = TRUE, quiz_passed_at = NOW(), certificate_issued = TRUE, certificate_issued_at = NOW(), completion_percentage = 100`,
        [userId, input.trainingType]
      );

      const allProgress = await mysql.query<{ training_type: string; quiz_passed: boolean }>(
        `SELECT training_type, quiz_passed FROM user_training_progress WHERE user_id = ?`,
        [userId]
      );
      const passedMap: Record<string, boolean> = {};
      allProgress.forEach((p) => { passedMap[p.training_type] = !!p.quiz_passed; });
      passedMap[input.trainingType] = true;
      const allPoliciesPassed = POLICY_SEQUENCE.every((pid) => passedMap[pid] === true);

      return {
        success: true,
        passed: true,
        score: input.score,
        certificateId: cid,
        certificateNumber,
        policyName: currentPolicyLabel,
        nextPolicyId,
        nextPolicyLabel,
        allPoliciesPassed,
        message: `Thanks for completion of ${currentPolicyLabel} policy and your ${input.score}% scored.`,
      };
    }

    await mysql.execute(
      `INSERT INTO user_training_progress
       (id, user_id, training_type, completion_percentage)
       VALUES (UUID(), ?, ?, 75)
       ON DUPLICATE KEY UPDATE
       quiz_passed = FALSE, completion_percentage = 75`,
      [userId, input.trainingType]
    );

    return {
      success: true,
      passed: false,
      score: input.score,
      policyName: currentPolicyLabel,
      nextPolicyId: null,
      nextPolicyLabel: null,
      allPoliciesPassed: false,
      message: `You scored ${input.score}% on the ${currentPolicyLabel} quiz. You need at least ${rule.passThreshold}% to pass. Please review the material and try again.`,
    };
  });
