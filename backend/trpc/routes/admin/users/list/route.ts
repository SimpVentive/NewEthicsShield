import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const listUsersProcedure = protectedProcedure
  .input(
    z.object({
      role: z.enum(['employee', 'vendor', 'contractor', 'supplier', 'customer', 'ex-employee', 'icc_member', 'presiding_officer', 'admin', 'ceo', 'chro', 'legal', 'case_manager']).optional(),
      status: z.enum(['active', 'inactive', 'suspended']).optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Fetching users from database:', input);

    try {
      const mysql = getMySQL();
      
      let whereConditions: string[] = [];
      let queryParams: any[] = [];

      if (input.role) {
        whereConditions.push('role = ?');
        queryParams.push(input.role);
      }

      const statusMap: Record<string, boolean | string> = {
        active: true,
        inactive: false,
        suspended: false,
      };

      if (input.status) {
        whereConditions.push('is_active = ?');
        queryParams.push(statusMap[input.status] !== undefined ? statusMap[input.status] : true);
      }

      if (input.search) {
        whereConditions.push('(name LIKE ? OR email LIKE ? OR employee_id LIKE ?)');
        const searchTerm = `%${input.search}%`;
        queryParams.push(searchTerm, searchTerm, searchTerm);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
      
      const countResult = await mysql.queryOne<{ total: number }>(
        `SELECT COUNT(*) as total FROM users ${whereClause}`,
        queryParams
      );
      const total = countResult?.total || 0;

      const offset = (input.page - 1) * input.limit;
      queryParams.push(input.limit, offset);

      const users = await mysql.query<any>(
        `SELECT 
          id,
          employee_id as employeeId,
          email,
          name,
          phone,
          role,
          department,
          designation,
          is_active as isActive,
          two_factor_enabled as mfaEnabled,
          last_login as lastLogin,
          created_at as createdAt
        FROM users
        ${whereClause}
        ORDER BY created_at DESC
        LIMIT ? OFFSET ?`,
        queryParams
      );

      const formattedUsers = users.map(user => ({
        id: user.id,
        employeeId: user.employeeId,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
        designation: user.designation,
        phone: user.phone,
        status: user.isActive ? 'active' as const : 'inactive' as const,
        mfaEnabled: user.mfaEnabled,
        lastLogin: user.lastLogin ? new Date(user.lastLogin).toISOString() : null,
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString(),
      }));

      console.log(`[Admin] Fetched ${formattedUsers.length} users from database`);

      return {
        users: formattedUsers,
        pagination: {
          page: input.page,
          limit: input.limit,
          total,
          totalPages: Math.ceil(total / input.limit),
        },
      };
    } catch (error) {
      console.error('[Admin] Error fetching users:', error);
      throw new Error('Failed to fetch users from database');
    }
  });
