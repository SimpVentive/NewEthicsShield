import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";

export const listUsersProcedure = protectedProcedure
  .input(
    z.object({
      role: z.enum(['complainant', 'respondent', 'investigator', 'committee_member', 'admin', 'auditor']).optional(),
      status: z.enum(['active', 'inactive', 'suspended']).optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Fetching users:', input);

    const mockUsers = [
      {
        id: 'USER_001',
        email: 'investigator1@aparna.com',
        name: 'Ramesh Kumar',
        role: 'investigator' as const,
        department: 'HR',
        phone: '+91 98765 43210',
        status: 'active' as const,
        mfaEnabled: true,
        lastLogin: new Date(Date.now() - 3600000).toISOString(),
        casesAssigned: 5,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      },
      {
        id: 'USER_002',
        email: 'committee@aparna.com',
        name: 'Priya Sharma',
        role: 'committee_member' as const,
        department: 'Legal',
        phone: '+91 98765 43211',
        status: 'active' as const,
        mfaEnabled: true,
        lastLogin: new Date(Date.now() - 7200000).toISOString(),
        casesReviewed: 12,
        createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
      },
      {
        id: 'USER_003',
        email: 'auditor@aparna.com',
        name: 'Venkat Reddy',
        role: 'auditor' as const,
        department: 'Compliance',
        phone: '+91 98765 43212',
        status: 'active' as const,
        mfaEnabled: true,
        lastLogin: new Date(Date.now() - 86400000).toISOString(),
        reportsGenerated: 24,
        createdAt: new Date(Date.now() - 86400000 * 90).toISOString(),
      },
    ];

    let filteredUsers = mockUsers;

    if (input.role) {
      filteredUsers = filteredUsers.filter((u) => u.role === input.role);
    }

    if (input.status) {
      filteredUsers = filteredUsers.filter((u) => u.status === input.status);
    }

    if (input.search) {
      const searchLower = input.search.toLowerCase();
      filteredUsers = filteredUsers.filter(
        (u) =>
          u.name.toLowerCase().includes(searchLower) ||
          u.email.toLowerCase().includes(searchLower)
      );
    }

    const total = filteredUsers.length;
    const startIndex = (input.page - 1) * input.limit;
    const endIndex = startIndex + input.limit;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    return {
      users: paginatedUsers,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
    };
  });
