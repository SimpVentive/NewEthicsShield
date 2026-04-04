import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import { TRPCError } from "@trpc/server";
import crypto from 'crypto';

const verifyOTPSchema = z.object({
  sessionId: z.string(),
  otp: z.string().length(6, "OTP must be 6 digits"),
  role: z.string(),
  employeeId: z.string().optional(),
});

export const verifyOTPProcedure = publicProcedure
  .input(verifyOTPSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[OTP] Verifying OTP:", {
      sessionId: input.sessionId,
      otp: input.otp,
      role: input.role,
    });

    try {
      const otpRecord = await mysql.queryOne<any>(
        `SELECT * FROM otp_verifications WHERE session_id = ?`,
        [input.sessionId]
      );

      if (!otpRecord) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invalid session. Please request a new OTP.',
        });
      }

      if (otpRecord.is_verified) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'OTP already used. Please request a new OTP.',
        });
      }

      if (new Date(otpRecord.expires_at) < new Date()) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'OTP expired. Please request a new OTP.',
        });
      }

      if (otpRecord.attempts >= 3) {
        throw new TRPCError({
          code: 'TOO_MANY_REQUESTS',
          message: 'Too many failed attempts. Please request a new OTP.',
        });
      }

      const storedOtp = otpRecord.otp_code.toString().trim();
      const inputOtp = input.otp.toString().trim();
      
      console.log("[OTP] Comparing:", { stored: storedOtp, input: inputOtp, match: storedOtp === inputOtp });
      
      if (storedOtp !== inputOtp) {
        await mysql.execute(
          `UPDATE otp_verifications SET attempts = attempts + 1 WHERE session_id = ?`,
          [input.sessionId]
        );
        
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid OTP. Please try again.',
        });
      }

      await mysql.execute(
        `UPDATE otp_verifications SET is_verified = TRUE, verified_at = NOW() WHERE session_id = ?`,
        [input.sessionId]
      );

      //const token = crypto.randomBytes(32).toString('hex');
      const userId = crypto.randomUUID();
      const user = await mysql.queryOne<any>(
        `SELECT id, email, name, phone, role, two_factor_secret, employee_id FROM users WHERE phone = ? AND role = ? AND is_active = TRUE`,
        [otpRecord.phone_number, otpRecord.user_role]
      );

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found. Please register first.',
        });
      }

      if (input.employeeId && user.employee_id !== input.employeeId) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Employee ID does not match.',
        });
      }
      
      // Generate login token
      const token = crypto.randomBytes(32).toString("hex");

      try {
        await mysql.execute(
          `INSERT INTO auth_tokens (user_id, token, expires_at)
            VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))`,
          [user.id, token]
        );
      } catch (error: any) {
        // If auth_tokens table doesn't exist, log warning but continue
        if (error.code === 'ER_NO_SUCH_TABLE' || error.message?.includes('auth_tokens')) {
          console.warn('[OTP] auth_tokens table not found, skipping token storage');
        } else {
          throw error;
        }
      }
      
      console.log("[OTP] OTP verified successfully for:", otpRecord.phone_number);

      return {
        success: true,
        token,
        user: {
          id: user.id,
          user_type: user.role,
          name: user.name,
          email: user.email,
          mobile: user.phone,
          role: 'user',
          employee_number: user.employee_id,
        },
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      console.error("[OTP] Verify OTP error:", error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An error occurred while verifying OTP. Please try again.',
      });
    }
  });
