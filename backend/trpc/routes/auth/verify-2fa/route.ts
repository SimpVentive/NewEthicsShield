import { z } from "zod";
import { publicProcedure } from "../../../create-context";

const verify2FASchema = z.object({
  userId: z.string(),
  code: z.string().length(6, "2FA code must be 6 digits"),
});

export const verify2FAProcedure = publicProcedure
  .input(verify2FASchema)
  .mutation(async ({ input }) => {
    console.log("Verifying 2FA:", { userId: input.userId, code: input.code });

    if (input.code === "123456") {
      return {
        success: true,
        token: "token_" + Math.random().toString(36).substring(7),
        user: {
          id: input.userId,
          role: "employee",
          name: "John Doe",
        },
      };
    }

    throw new Error("Invalid 2FA code");
  });
