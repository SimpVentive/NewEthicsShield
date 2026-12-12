import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import { TRPCError } from "@trpc/server";
import crypto from 'crypto';

const adminLoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(7, "Password must be at least 7 characters"),
});

export const adminLoginProcedure = publicProcedure
  .input(adminLoginSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[Auth] Admin login attempt:", {
      email: input.email,
    });

    try {
      const user = await mysql.queryOne(
        `SELECT id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, 
                is_active, failed_login_attempts, account_locked_until, two_factor_enabled
         FROM users 
         WHERE email = ? AND is_active = TRUE AND (role = 'admin' OR role = 'super_admin' OR role = 'ICC_member' OR role = 'hr_admin')`,
        [input.email]
      );

      if (!user) {
        console.log("[Auth] Admin user not found for email:", input.email);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials or insufficient permissions',
        });
      }

      if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
        const lockTimeRemaining = Math.ceil((new Date(user.account_locked_until).getTime() - Date.now()) / 60000);
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: `Account is locked. Please try again in ${lockTimeRemaining} minutes.`,
        });
      }

      const isValid = await mysql.verifyPassword(input.password, user.password_hash);

      if (!isValid) {
        await mysql.execute(
          `UPDATE users 
           SET failed_login_attempts = failed_login_attempts + 1,
               account_locked_until = CASE 
                 WHEN failed_login_attempts >= 4 THEN DATE_ADD(NOW(), INTERVAL 30 MINUTE)
                 ELSE NULL
               END
           WHERE id = ?`,
          [user.id]
        );
        
        console.log("[Auth] Invalid password for admin user:", user.email);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials',
        });
      }

      await mysql.execute(
        `UPDATE users 
         SET failed_login_attempts = 0, 
             account_locked_until = NULL, 
             last_login = NOW()
         WHERE id = ?`,
        [user.id]
      );

      const token = crypto.randomBytes(32).toString('hex');
      if (!user.two_factor_enabled) {
        await mysql.execute(
          `INSERT INTO auth_tokens (user_id, token, expires_at)
           VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))`,
          [user.id, token]
        );
      }
      const otp = '123456';
      
      console.log("[Auth] Admin login successful for user:", user.email, "Role:", user.role);
      
      if (user.two_factor_enabled) {
        const istOffsetMs = 5.5 * 60 * 60 * 1000;
        const nowIST = new Date(Date.now() + istOffsetMs);
        const expiresAtIST = new Date(nowIST.getTime() + 15 * 60 * 1000);

        await mysql.execute(
          `INSERT INTO two_factor_codes (user_id, code, delivery_method, expires_at, created_at) 
           VALUES (?, ?, ?, ?, NOW())`,
          [user.id, otp, 'app', expiresAtIST]
        );
        
        console.log("[Auth] ⚠️  FOR TESTING ONLY - Admin 2FA Code:", otp);
      }

      return {
        success: true,
        require2FA: user.two_factor_enabled,
        userId: user.id,
        token: !user.two_factor_enabled ? token : undefined,
        user: !user.two_factor_enabled ? {
          id: user.id,
          user_type: user.role,
          name: user.name,
          email: user.email,
          mobile: user.phone,
          role: 'admin',
          department: user.department,
          designation: user.designation,
        } : undefined,
        message: user.two_factor_enabled ? "2FA required" : "Admin login successful",
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      console.error("[Auth] Admin login error:", error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An error occurred during login',
      });
    }
  });
