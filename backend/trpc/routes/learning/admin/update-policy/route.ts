import { publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const updatePolicyProcedure = publicProcedure
  .input(
    z.object({
      content: z.string(),
      version: z.string(),
      effectiveDate: z.string(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Policy updated:", input);

    return {
      success: true,
      message: "Policy updated successfully",
      version: input.version,
    };
  });
