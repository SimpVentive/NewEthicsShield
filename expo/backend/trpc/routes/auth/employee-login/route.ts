import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import { TRPCError } from "@trpc/server";
import crypto from 'crypto';

const employeeLoginSchema = z.object({
  loginMethod: z.enum(["employeeId", "mobile"]),
  identifier: z.string().min(1, "Identifier is required"),
  //password: z.string().min(6, "Password must be at least 6 characters"),
  employeeId: z.string().min(1, "Employee ID is required"),
  mobile: z.string().min(10, "Invalid phone number"),
  rememberMe: z.boolean().optional(),
});

export const employeeLoginProcedure = publicProcedure
  .input(employeeLoginSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();
    
    console.log("[Auth] Employee login attempt:", {
      loginMethod: input.loginMethod,
      identifier: input.identifier,
      employeeId: input.employeeId,
      mobile: input.mobile,
      rememberMe: input.rememberMe,
    });

    try {
      let user: any = null;

     
        user = await mysql.queryOne(
          `SELECT id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, 
                  is_active, failed_login_attempts, account_locked_until, two_factor_enabled
           FROM users 
           WHERE employee_id = ? AND phone = ? AND is_active = TRUE`,
          [input.employeeId, input.mobile]
        );
      

      /* if (input.loginMethod === "employeeId") {
        user = await mysql.queryOne(
          `SELECT id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, 
                  is_active, failed_login_attempts, account_locked_until, two_factor_enabled
           FROM users 
           WHERE employee_id = ? AND is_active = TRUE`,
          [input.identifier]
        );
      } else if (input.loginMethod === "mobile") {
        user = await mysql.queryOne(
          `SELECT id, employee_id, email, password_hash, name, phone, role, user_type, department, designation,
                  is_active, failed_login_attempts, account_locked_until, two_factor_enabled
           FROM users 
           WHERE phone = ? AND is_active = TRUE`,
          [input.identifier]
        );
      } */

      if (!user) {
        console.log("[Auth] User not found for identifier:", input.identifier);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials',
        });
      }

      if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
        const lockTimeRemaining = Math.ceil((new Date(user.account_locked_until).getTime() - Date.now()) / 60000);
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: `Account is locked. Please try again in ${lockTimeRemaining} minutes.`,
        });
      }

      // Try bcrypt verification first, then fall back to plain text comparison
      /*let isValid = false;
      try {
        isValid = await mysql.verifyPassword(input.password, user.password_hash);
      } catch (error) {
        // If bcrypt verification fails, try plain text comparison
        console.log('[Auth] Bcrypt verification failed, trying plain text comparison');
        isValid = input.password === user.password_hash;
      }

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
        
        console.log("[Auth] Invalid password for user:", user.email);
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials',
        });
      }*/

      await mysql.execute(
        `UPDATE users 
         SET failed_login_attempts = 0, 
             account_locked_until = NULL, 
             last_login = NOW()
         WHERE id = ?`,
        [user.id]
      );

      const token = crypto.randomBytes(32).toString('hex');
      //const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otp = 123456; // For testing purposes
      console.log("[Auth] Login successful for user:", user.email);
      if (user.two_factor_enabled) {
        const istOffsetMs = 5.5 * 60 * 60 * 1000;
        const nowIST = new Date(Date.now() + istOffsetMs);
        const expiresAtIST = new Date(nowIST.getTime() + 15 * 60 * 1000); // 15 mins later

        await mysql.execute(`INSERT INTO two_factor_codes (user_id, code, delivery_method, expires_at, created_at) VALUES (?, ?, ?, ?, NOW())`, [user.id, otp.toString(), 'app', expiresAtIST]);
        console.log("[Auth] ⚠️  FOR TESTING ONLY - 2FA Code:", otp);
      }
      else{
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
            console.warn('[Auth] auth_tokens table not found, skipping token storage');
          } else {
            throw error;
          }
        }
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
          role:'user',
          employee_number: user.employee_id,
        } : undefined,
        message: user.two_factor_enabled ? "2FA required" : "Login successful",
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }
      console.error("[Auth] Login error:", error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An error occurred during login',
      });
    }
  });
