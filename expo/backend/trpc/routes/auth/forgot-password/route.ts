import { z } from "zod";
import { publicProcedure } from "../../../create-context";

const forgotPasswordSchema = z.object({
  loginMethod: z.enum(["employeeId", "mobile"]),
  identifier: z.string().min(1, "Identifier is required"),
});

export const forgotPasswordProcedure = publicProcedure
  .input(forgotPasswordSchema)
  .mutation(async ({ input }) => {
    console.log("Password reset requested:", {
      loginMethod: input.loginMethod,
      identifier: input.identifier,
    });

    return {
      success: true,
      message: "Password reset instructions sent to your registered email",
    };
  });
