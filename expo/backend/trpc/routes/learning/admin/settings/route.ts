import { publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const getLearningSettingsProcedure = publicProcedure.query(async () => {
  return {
    passThreshold: 70,
    quizTimeLimit: 600,
    showExplanations: true,
    randomizeQuestions: true,
    questionsPerQuiz: 10,
    allowRetake: true,
    certificateEnabled: true,
  };
});

export const updateLearningSettingsProcedure = publicProcedure
  .input(
    z.object({
      passThreshold: z.number().min(0).max(100).optional(),
      quizTimeLimit: z.number().optional(),
      showExplanations: z.boolean().optional(),
      randomizeQuestions: z.boolean().optional(),
      questionsPerQuiz: z.number().optional(),
      allowRetake: z.boolean().optional(),
      certificateEnabled: z.boolean().optional(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Learning settings updated:", input);

    return {
      success: true,
      message: "Settings updated successfully",
    };
  });
