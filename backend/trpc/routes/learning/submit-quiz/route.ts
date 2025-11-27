import { protectedProcedure, publicProcedure, userProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";
import { randomUUID } from "crypto";

export const submitQuizProcedure = userProcedure
  .input(
    z.object({
      trainingType: z.enum(["posh", "safety"]),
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
    const passed = input.score >= 70;

    const id = randomUUID();

    const attemptId = await mysql.queryOne<{ id: string }>(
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


    if (passed) {
      const certificateNumber = `${input.trainingType.toUpperCase()}-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      const cid = randomUUID();
      const certificateId = await mysql.queryOne<{ id: string }>(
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

      return {
        success: true,
        passed: true,
        score: input.score,
        certificateId: cid,
        certificateNumber,
        message: "Congratulations! You have passed the certification quiz. Your certificate is now available.",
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
      message: "You did not meet the passing threshold. Please review the material and try again.",
    };
  });
