import { z } from "zod";
import { publicProcedure } from "../../../create-context";

const sendOTPSchema = z.object({
  countryCode: z.string(),
  phoneNumber: z.string().min(10, "Invalid phone number"),
  role: z.enum(["contractor", "customer", "ex-employee", "supplier"]),
});

export const sendOTPProcedure = publicProcedure
  .input(sendOTPSchema)
  .mutation(async ({ input }) => {
    console.log("Sending OTP:", {
      phone: input.countryCode + input.phoneNumber,
      role: input.role,
    });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("Generated OTP:", otp);

    return {
      success: true,
      message: "OTP sent successfully",
      sessionId: "session_" + Math.random().toString(36).substring(7),
    };
  });
