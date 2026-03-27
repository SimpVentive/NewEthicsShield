import { publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const updateVideoUrlProcedure = publicProcedure
  .input(
    z.object({
      videoUrl: z.string().url(),
      title: z.string().optional(),
      description: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Video URL updated:", input);

    return {
      success: true,
      message: "Learning video URL updated successfully",
      videoUrl: input.videoUrl,
    };
  });
