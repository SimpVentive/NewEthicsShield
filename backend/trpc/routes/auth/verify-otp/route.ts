import { z } from "zod";
import { publicProcedure } from "../../../create-context";

const verifyOTPSchema = z.object({
  sessionId: z.string(),
  otp: z.string().length(6, "OTP must be 6 digits"),
  role: z.string(),
});

export const verifyOTPProcedure = publicProcedure
  .input(verifyOTPSchema)
  .mutation(async ({ input }) => {
    console.log("Verifying OTP:", {
      sessionId: input.sessionId,
      otp: input.otp,
      role: input.role,
    });

    if (input.otp === "123456") {
      return {
        success: true,
        token: "token_" + Math.random().toString(36).substring(7),
        user: {
          id: "user_" + Math.random().toString(36).substring(7),
          role: input.role,
          phoneVerified: true,
        },
      };
    }

    throw new Error("Invalid OTP");
  });
