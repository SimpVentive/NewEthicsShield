import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import { TRPCError } from "@trpc/server";
import crypto from 'crypto';

const verify2FASchema = z.object({
  userId: z.string(),
  code: z.string().length(6, "2FA code must be 6 digits"),
});

export const verify2FAProcedure = publicProcedure
  .input(verify2FASchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[2FA] Verifying 2FA code:", { userId: input.userId, code: input.code });

    const user = await mysql.queryOne<any>(
      `SELECT id, email, name, phone, role, two_factor_secret FROM users WHERE id = ? AND is_active = TRUE`,
      [input.userId]
    );

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    const twoFactorRecords = await mysql.query<any>(
      `SELECT * FROM two_factor_codes WHERE user_id = ? AND is_used = FALSE AND expires_at > NOW() ORDER BY created_at DESC`,
      [input.userId]
    );
    
    console.log("[2FA] Found records:", twoFactorRecords.length);
    
    const twoFactorRecord = twoFactorRecords.find((record: any) => 
      record.code.toString().trim() === input.code.toString().trim()
    );
    
    console.log("[2FA] Matching record found:", !!twoFactorRecord);

    if (!twoFactorRecord) {
      await mysql.execute(
        `UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = ?`,
        [input.userId]
      );

      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired 2FA code',
      });
    }

    await mysql.execute(
      `UPDATE two_factor_codes SET is_used = TRUE WHERE id = ?`,
      [twoFactorRecord.id]
    );

    await mysql.execute(
      `UPDATE users SET failed_login_attempts = 0, last_login = NOW() WHERE id = ?`,
      [input.userId]
    );

    const token = crypto.randomBytes(32).toString('hex');

    console.log("[2FA] 2FA verified successfully for:", user.email);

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
      },
    };
  });
