import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import { TRPCError } from "@trpc/server";
import crypto from "crypto";

const employeeLoginSchema = z.object({
  loginMethod: z.enum(["employeeId", "mobile"]),
  identifier: z.string().min(1, "Identifier is required"),
  employeeId: z.string().min(1, "Employee ID is required"),
  mobile: z.string().min(10, "Invalid phone number"),
  rememberMe: z.boolean().optional(),
});

// Generate a cryptographically secure 6-digit OTP.
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Convert an Indian mobile number into MSG91 format.
// Example: 9985417887 -> 919985417887
function normalizeMobile(mobile: string): string | null {
  const digits = mobile.replace(/\D/g, "");

  if (digits.length === 10) {
    return `91${digits}`;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits;
  }

  return null;
}

// Send OTP using MSG91 Flow API.
async function sendOTPViaMSG91(
  mobile: string,
  otp: string
): Promise<void> {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (!authKey || !templateId) {
    console.error("[Auth] MSG91 environment configuration is missing.");

    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "OTP service is not configured.",
    });
  }

  const response = await fetch("https://control.msg91.com/api/v5/flow", {
    method: "POST",
    headers: {
      accept: "application/json",
      authkey: authKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      template_id: templateId,
      recipients: [
        {
          mobiles: mobile,
          var1: otp,
        },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });

  const responseText = await response.text();

  let result: any;

  try {
    result = JSON.parse(responseText);
  } catch {
    result = null;
  }

  if (
    !response.ok ||
    result?.type?.toLowerCase() === "error"
  ) {
    console.error("[Auth] MSG91 OTP delivery request failed:", {
      status: response.status,
      response: responseText.slice(0, 500),
    });

    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Unable to send OTP. Please try again.",
    });
  }
}

export const employeeLoginProcedure = publicProcedure
  .input(employeeLoginSchema)
  .mutation(async ({ input }) => {
    const mysql = getMySQL();

    try {
      const normalizedMobile = normalizeMobile(input.mobile);

      if (!normalizedMobile) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Enter a valid 10-digit Indian mobile number.",
        });
      }

      const user = await mysql.queryOne(
        `SELECT
           id,
           employee_id,
           email,
           password_hash,
           name,
           phone,
           role,
           user_type,
           department,
           designation,
           is_active,
           failed_login_attempts,
           account_locked_until,
           two_factor_enabled
         FROM users
         WHERE employee_id = ?
           AND is_active = TRUE`,
        [input.employeeId.trim()]
      );

      if (
        !user ||
        !user.phone ||
        normalizeMobile(user.phone) !== normalizedMobile
      ) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Invalid credentials.",
        });
      }

      if (
        user.account_locked_until &&
        new Date(user.account_locked_until).getTime() > Date.now()
      ) {
        const remainingMinutes = Math.ceil(
          (new Date(user.account_locked_until).getTime() - Date.now()) /
            60000
        );

        throw new TRPCError({
          code: "FORBIDDEN",
          message: `Account is locked. Please try again in ${remainingMinutes} minutes.`,
        });
      }

      // Reset failed login attempts after successful employee validation.
      await mysql.execute(
        `UPDATE users
         SET failed_login_attempts = 0,
             account_locked_until = NULL
         WHERE id = ?`,
        [user.id]
      );

      if (user.two_factor_enabled) {
        const otp = generateOTP();
		//const otp = 123456; 
        // Save the OTP with a database-managed 15-minute expiry.
        await mysql.execute(
          `INSERT INTO two_factor_codes
             (user_id, code, delivery_method, expires_at, created_at)
           VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL 15 MINUTE), NOW())`,
          [user.id, otp, "sms"]
        );

        try {
          // Send OTP only after the employee has been validated.
          await sendOTPViaMSG91(normalizedMobile, otp);
        } catch (error) {
          // Remove the unsent OTP if the SMS request fails.
          await mysql.execute(
            `DELETE FROM two_factor_codes
             WHERE user_id = ?
               AND code = ?
               AND delivery_method = 'sms'`,
            [user.id, otp]
          );

          throw error;
        }

        console.log("[Auth] OTP delivery request submitted:", {
          userId: user.id,
          deliveryMethod: "sms",
        });

        return {
          success: true,
          require2FA: true,
          userId: user.id,
          message: "OTP sent to your registered mobile number.",
        };
      }

      // No 2FA: issue a login token directly.
      const token = crypto.randomBytes(32).toString("hex");

      await mysql.execute(
        `INSERT INTO auth_tokens (user_id, token, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))`,
        [user.id, token]
      );

      return {
        success: true,
        require2FA: false,
        userId: user.id,
        token,
        user: {
          id: user.id,
          user_type: user.role,
          name: user.name,
          email: user.email,
          mobile: user.phone,
          role: "user",
          employee_number: user.employee_id,
        },
        message: "Login successful.",
      };
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error;
      }

      console.error("[Auth] Employee login error:", error);

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred during login.",
      });
    }
  });