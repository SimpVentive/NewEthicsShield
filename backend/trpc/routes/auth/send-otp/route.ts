import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import crypto from 'crypto';

const sendOTPSchema = z.object({
  countryCode: z.string(),
  phoneNumber: z.string().min(10, "Invalid phone number"),
  role: z.enum(["contractor", "customer", "ex-employee", "supplier", "vendor", "employee"]),
});

export const sendOTPProcedure = publicProcedure
  .input(sendOTPSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[OTP] Sending OTP:", {
      phone: input.countryCode + input.phoneNumber,
      role: input.role,
    });

    //const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otp = 123456; // For testing purposes
    const sessionId = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    console.log("[OTP] Generated OTP:", otp, "Valid until:", expiresAt.toISOString());
    console.log("[OTP] ⚠️  FOR TESTING ONLY - OTP Code:", otp);

    await mysql.execute(
      `DELETE FROM otp_verifications 
       WHERE phone_number = ? AND country_code = ? AND is_verified = FALSE`,
      [input.phoneNumber, input.countryCode]
    );

    await mysql.execute(
      `INSERT INTO otp_verifications (id, session_id, phone_number, country_code, otp_code, user_role, expires_at)
       VALUES (UUID(), ?, ?, ?, ?, ?, ?)`,
      [sessionId, input.phoneNumber, input.countryCode, otp.toString(), input.role, expiresAt]
    );

    console.log("[OTP] OTP stored in database with session:", sessionId);

    return {
      success: true,
      message: "OTP sent successfully. Valid for 10 minutes.",
      sessionId,
    };
  });
