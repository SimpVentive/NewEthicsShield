import { publicProcedure } from "../../../../create-context";
import { z } from "zod";

const questionSchema = z.object({
  id: z.string().optional(),
  question: z.string(),
  options: z.array(z.string()),
  correctAnswer: z.number(),
  explanation: z.string().optional(),
});

export const addQuestionProcedure = publicProcedure
  .input(questionSchema)
  .mutation(async ({ input }) => {
    console.log("Question added:", input);

    return {
      success: true,
      message: "Question added successfully",
      questionId: `Q-${Date.now()}`,
    };
  });

export const updateQuestionProcedure = publicProcedure
  .input(
    z.object({
      questionId: z.string(),
      updates: questionSchema.partial(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Question updated:", input);

    return {
      success: true,
      message: "Question updated successfully",
    };
  });

export const deleteQuestionProcedure = publicProcedure
  .input(z.object({ questionId: z.string() }))
  .mutation(async ({ input }) => {
    console.log("Question deleted:", input.questionId);

    return {
      success: true,
      message: "Question deleted successfully",
    };
  });

export const getQuestionBankProcedure = publicProcedure.query(async () => {
  return {
    questions: [],
    total: 0,
  };
});
