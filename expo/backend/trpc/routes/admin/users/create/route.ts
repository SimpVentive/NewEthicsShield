import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const createUserProcedure = protectedProcedure
  .input(
    z.object({
      email: z.string().email(),
      name: z.string(),
      employeeId: z.string().optional(),
      role: z.enum(['employee', 'vendor', 'contractor', 'supplier', 'customer', 'ex-employee', 'icc_member', 'presiding_officer', 'admin', 'ceo', 'chro', 'legal', 'case_manager']),
      department: z.string().optional(),
      designation: z.string().optional(),
      phone: z.string().optional(),
      mfaEnabled: z.boolean().default(false),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Creating user:', input.email);

    try {
      const mysql = getMySQL();
      
      const existingUser = await mysql.queryOne(
        'SELECT id FROM users WHERE email = ?',
        [input.email]
      );
      
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const userId = mysql.generateUUID();
      const tempPassword = Math.random().toString(36).slice(-10) + 'A1!';
      const passwordHash = await mysql.hashPassword(tempPassword);

      await mysql.execute(
        `INSERT INTO users (
          id, employee_id, email, password_hash, name, phone,
          role, department, designation, two_factor_enabled, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          input.employeeId || null,
          input.email,
          passwordHash,
          input.name,
          input.phone || null,
          input.role,
          input.department || null,
          input.designation || null,
          input.mfaEnabled,
          true
        ]
      );

      console.log('[Admin] User created successfully in database:', userId);

      const user = {
        id: userId,
        email: input.email,
        name: input.name,
        employeeId: input.employeeId,
        role: input.role,
        department: input.department,
        designation: input.designation,
        phone: input.phone,
        mfaEnabled: input.mfaEnabled,
        status: 'active' as const,
        createdAt: new Date().toISOString(),
        tempPassword,
      };

      return {
        success: true,
        user,
        message: `User created successfully. Temporary password: ${tempPassword}`,
      };
    } catch (error) {
      console.error('[Admin] Error creating user:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to create user');
    }
  });
