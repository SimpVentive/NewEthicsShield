import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import crypto from 'crypto';

const sendOTPSchema = z.object({
  countryCode: z.string(),
  phoneNumber: z.string().min(10, "Invalid phone number"),
  employeeId: z.string().min(1, "Employee ID is required"),
  role: z.enum(["contractor", "customer", "ex-employee", "supplier", "vendor", "employee"]),
});

export const sendOTPProcedure = publicProcedure
  .input(sendOTPSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[OTP] Sending OTP:", {
      phone: input.countryCode + input.phoneNumber,
      role: input.role,
      employeeId: input.employeeId,
    });

    const existingUser = await mysql.queryOne<any>(
      'SELECT id FROM users WHERE employee_id = ? AND phone = ? AND role = ? AND is_active = TRUE',
      [input.employeeId, input.phoneNumber, input.role]
    );

    if (!existingUser) {
      throw new Error('No active user found with this Employee ID and phone number.');
    }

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
