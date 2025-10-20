import { z } from "zod";
import { publicProcedure } from "../../../create-context";

const employeeLoginSchema = z.object({
  loginMethod: z.enum(["employeeId", "mobile"]),
  identifier: z.string().min(1, "Identifier is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

export const employeeLoginProcedure = publicProcedure
  .input(employeeLoginSchema)
  .mutation(async ({ input }) => {
    console.log("Employee login attempt:", {
      loginMethod: input.loginMethod,
      identifier: input.identifier,
      rememberMe: input.rememberMe,
    });

    if (input.password === "demo123") {
      return {
        success: true,
        require2FA: true,
        userId: "emp_" + Math.random().toString(36).substring(7),
        message: "2FA required",
      };
    }

    throw new Error("Invalid credentials");
  });
