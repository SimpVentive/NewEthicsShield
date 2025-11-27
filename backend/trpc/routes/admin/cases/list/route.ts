import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const listCasesProcedure = protectedProcedure
  .input(
    z.object({
      status: z.enum(['open', 'under_investigation', 'pending_action', 'closed', 'not_taken_up']).optional(),
      priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
      assignedTo: z.string().optional(),
      category: z.string().optional(),
      slaStatus: z.enum(['within_sla', 'approaching_deadline', 'overdue']).optional(),
      search: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(20),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Fetching cases:', input);

    const mockCases = [
      {
        id: 'CASE_001',
        complaintId: 'COMP_12345',
        category: 'Harassment/Discrimination',
        subCategory: 'Sexual',
        status: 'under_investigation' as const,
        priority: 'high' as const,
        assignedTo: {
          id: 'USER_001',
          name: 'Ramesh Kumar',
          role: 'investigator' as const,
        },
        submittedBy: {
          id: 'USER_101',
          name: 'Anonymous',
          isAnonymous: true,
        },
        submittedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        dueDate: new Date(Date.now() + 86400000 * 9).toISOString(),
        slaStatus: 'within_sla' as const,
        hoursRemaining: 216,
        lastUpdated: new Date(Date.now() - 3600000).toISOString(),
        tags: ['urgent', 'confidential'],
      },
      {
        id: 'CASE_002',
        complaintId: 'COMP_12346',
        category: 'Financial Misconduct',
        subCategory: 'Embezzlement',
        status: 'pending_action' as const,
        priority: 'critical' as const,
        assignedTo: {
          id: 'USER_001',
          name: 'Ramesh Kumar',
          role: 'investigator' as const,
        },
        submittedBy: {
          id: 'USER_102',
          name: 'Rajesh Singh',
          isAnonymous: false,
        },
        submittedAt: new Date(Date.now() - 86400000 * 12).toISOString(),
        dueDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        slaStatus: 'overdue' as const,
        hoursRemaining: -48,
        lastUpdated: new Date(Date.now() - 7200000).toISOString(),
        tags: ['financial', 'investigation_complete'],
      },
      {
        id: 'CASE_003',
        complaintId: 'COMP_12347',
        category: 'Safety',
        subCategory: 'Unsafe Conditions',
        status: 'open' as const,
        priority: 'medium' as const,
        assignedTo: null,
        submittedBy: {
          id: 'USER_103',
          name: 'Priya Reddy',
          isAnonymous: false,
        },
        submittedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        dueDate: new Date(Date.now() + 86400000 * 13).toISOString(),
        slaStatus: 'within_sla' as const,
        hoursRemaining: 312,
        lastUpdated: new Date(Date.now() - 86400000).toISOString(),
        tags: ['safety', 'factory_floor'],
      },
      {
        id: 'CASE_004',
        complaintId: 'COMP_12348',
        category: 'Data Privacy',
        subCategory: 'Breach/Leak',
        status: 'closed' as const,
        priority: 'low' as const,
        assignedTo: {
          id: 'USER_001',
          name: 'Ramesh Kumar',
          role: 'investigator' as const,
        },
        submittedBy: {
          id: 'USER_104',
          name: 'Anonymous',
          isAnonymous: true,
        },
        submittedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        dueDate: new Date(Date.now() - 86400000 * 16).toISOString(),
        slaStatus: 'within_sla' as const,
        hoursRemaining: 0,
        lastUpdated: new Date(Date.now() - 86400000 * 15).toISOString(),
        tags: ['resolved', 'privacy'],
      },
    ];

    let filteredCases = mockCases;

    if (input.status) {
      filteredCases = filteredCases.filter((c) => c.status === input.status);
    }

    if (input.priority) {
      filteredCases = filteredCases.filter((c) => c.priority === input.priority);
    }

    if (input.assignedTo) {
      filteredCases = filteredCases.filter((c) => c.assignedTo?.id === input.assignedTo);
    }

    if (input.category) {
      filteredCases = filteredCases.filter((c) => c.category === input.category);
    }

    if (input.slaStatus) {
      filteredCases = filteredCases.filter((c) => c.slaStatus === input.slaStatus);
    }

    if (input.search) {
      const searchLower = input.search.toLowerCase();
      filteredCases = filteredCases.filter(
        (c) =>
          c.complaintId.toLowerCase().includes(searchLower) ||
          c.category.toLowerCase().includes(searchLower) ||
          c.submittedBy.name.toLowerCase().includes(searchLower)
      );
    }

    const total = filteredCases.length;
    const startIndex = (input.page - 1) * input.limit;
    const endIndex = startIndex + input.limit;
    const paginatedCases = filteredCases.slice(startIndex, endIndex);

    return {
      cases: paginatedCases,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
      summary: {
        total,
        open: mockCases.filter((c) => c.status === 'open').length,
        underInvestigation: mockCases.filter((c) => c.status === 'under_investigation').length,
        pendingAction: mockCases.filter((c) => c.status === 'pending_action').length,
        closed: mockCases.filter((c) => c.status === 'closed').length,
        overdue: mockCases.filter((c) => c.slaStatus === 'overdue').length,
      },
    };
  });
