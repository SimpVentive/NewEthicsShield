import { publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const addQuestionProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string(),
      language: z.enum(['en', 'hi', 'te']).default('en'),
      question: z.string(),
      options: z.array(z.string()),
      correctAnswer: z.number(),
      explanation: z.string().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    })
  )
  .mutation(async ({ input }) => {
    try {
      const mysql = getMySQL();
      const id = mysql.generateUUID();
      console.log('[addQuestion] Adding question for:', input.trainingType);
      await mysql.execute(
        `INSERT INTO quiz_questions (id, training_type, language, question, options, correct_answer, explanation, difficulty, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
        [id, input.trainingType, input.language, input.question, JSON.stringify(input.options), input.correctAnswer, input.explanation || null, input.difficulty]
      );
      console.log('[addQuestion] Created question:', id);
      return { success: true, questionId: id, message: 'Question added successfully' };
    } catch (error) {
      console.error('[addQuestion] Error:', error);
      throw new Error('Failed to add question');
    }
  });

export const updateQuestionProcedure = publicProcedure
  .input(
    z.object({
      questionId: z.string(),
      question: z.string().optional(),
      options: z.array(z.string()).optional(),
      correctAnswer: z.number().optional(),
      explanation: z.string().optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      const mysql = getMySQL();
      const updates: string[] = [];
      const params: any[] = [];

      if (input.question !== undefined) { updates.push('question = ?'); params.push(input.question); }
      if (input.options !== undefined) { updates.push('options = ?'); params.push(JSON.stringify(input.options)); }
      if (input.correctAnswer !== undefined) { updates.push('correct_answer = ?'); params.push(input.correctAnswer); }
      if (input.explanation !== undefined) { updates.push('explanation = ?'); params.push(input.explanation); }
      if (input.difficulty !== undefined) { updates.push('difficulty = ?'); params.push(input.difficulty); }

      if (updates.length === 0) return { success: true, message: 'No changes' };

      params.push(input.questionId);
      await mysql.execute(
        `UPDATE quiz_questions SET ${updates.join(', ')} WHERE id = ?`,
        params
      );
      console.log('[updateQuestion] Updated question:', input.questionId);
      return { success: true, message: 'Question updated successfully' };
    } catch (error) {
      console.error('[updateQuestion] Error:', error);
      throw new Error('Failed to update question');
    }
  });

export const deleteQuestionProcedure = publicProcedure
  .input(z.object({ questionId: z.string() }))
  .mutation(async ({ input }) => {
    try {
      const mysql = getMySQL();
      console.log('[deleteQuestion] Deleting question:', input.questionId);
      await mysql.execute(
        `UPDATE quiz_questions SET is_active = FALSE WHERE id = ?`,
        [input.questionId]
      );
      return { success: true, message: 'Question deleted successfully' };
    } catch (error) {
      console.error('[deleteQuestion] Error:', error);
      throw new Error('Failed to delete question');
    }
  });

export const getQuestionBankProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string().optional(),
      language: z.enum(['en', 'hi', 'te']).optional(),
    }).optional()
  )
  .query(async ({ input }) => {
    try {
      const mysql = getMySQL();
      let sql = `SELECT id, training_type, language, question, options, correct_answer, explanation, difficulty
                 FROM quiz_questions WHERE is_active = TRUE`;
      const params: any[] = [];
      if (input?.trainingType) {
        sql += ` AND training_type = ?`;
        params.push(input.trainingType);
      }
      if (input?.language) {
        sql += ` AND language = ?`;
        params.push(input.language);
      }
      sql += ` ORDER BY created_at DESC`;

      const questions = await mysql.query<{
        id: string;
        training_type: string;
        language: string;
        question: string;
        options: string;
        correct_answer: number;
        explanation: string | null;
        difficulty: string;
      }>(sql, params);

      console.log('[getQuestionBank] Found', questions.length, 'questions');
      return {
        questions: questions.map((q) => ({
          id: q.id,
          trainingType: q.training_type,
          language: q.language,
          question: q.question,
          options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
          correctAnswer: q.correct_answer,
          explanation: q.explanation,
          difficulty: q.difficulty,
        })),
        total: questions.length,
      };
    } catch (error) {
      console.error('[getQuestionBank] Error:', error);
      return { questions: [], total: 0 };
    }
  });
