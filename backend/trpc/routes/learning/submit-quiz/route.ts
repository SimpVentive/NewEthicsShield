import { publicProcedure } from "../../../create-context";
import { z } from "zod";

export const submitQuizProcedure = publicProcedure
  .input(
    z.object({
      answers: z.record(z.string(), z.number()),
      score: z.number(),
      timeTaken: z.number(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Quiz submitted:", input);

    if (input.score >= 70) {
      const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        success: true,
        passed: true,
        score: input.score,
        certificateId,
        message: "Congratulations! You have passed the ethics certification quiz.",
      };
    }

    return {
      success: true,
      passed: false,
      score: input.score,
      message: "You did not meet the passing threshold. Please review the material and try again.",
    };
  });
