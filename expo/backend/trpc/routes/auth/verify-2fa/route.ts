import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";

const verify2FASchema = z.object({
  userId: z.string(),
  code: z.string().length(6, "2FA code must be 6 digits"),
});

export const verify2FAProcedure = publicProcedure
  .input(verify2FASchema)
  .mutation(async ({ input, ctx }) => {
    const mysql = ctx.mysql;

    const user = await mysql.queryOne<any>(
      `SELECT id, email, name, phone, role, employee_id 
       FROM users 
       WHERE id = ? AND is_active = TRUE`,
      [input.userId]
    );

    if (!user) {
      throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    }

    const codes = await mysql.query<any>(
      `SELECT * FROM two_factor_codes 
       WHERE user_id = ? AND is_used = FALSE AND expires_at > NOW()
       ORDER BY created_at DESC`,
      [input.userId]
    );

    const match = codes.find(
      (r: any) => r.code.toString().trim() === input.code.trim()
    );

    if (!match) {
      await mysql.execute(
        `UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = ?`,
        [input.userId]
      );
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid or expired 2FA code",
      });
    }

    await mysql.execute(
      `UPDATE two_factor_codes SET is_used = TRUE WHERE id = ?`,
      [match.id]
    );

    // Reset failed attempts
    await mysql.execute(
      `UPDATE users SET failed_login_attempts = 0, last_login = NOW() WHERE id = ?`,
      [input.userId]
    );

    // Generate login token
    const token = crypto.randomBytes(32).toString("hex");

    try {
      await mysql.execute(
        `INSERT INTO auth_tokens (user_id, token, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))`,
        [input.userId, token]
      );
    } catch (error: any) {
      // If auth_tokens table doesn't exist, log warning but continue
      if (error.code === 'ER_NO_SUCH_TABLE' || error.message?.includes('auth_tokens')) {
        console.warn('[2FA] auth_tokens table not found, skipping token storage');
      } else {
        throw error;
      }
    }

    return {
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        mobile: user.phone,
        user_type: user.role,
        role:user.role=='admin' ? 'admin' : 'user',
        employee_number: user.employee_id,
      },
    };
  });
