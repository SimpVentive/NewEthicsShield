import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";

export const logAuditEventProcedure = protectedProcedure
  .input(
    z.object({
      action: z.string(),
      resource: z.string(),
      resourceId: z.string().optional(),
      details: z.record(z.string(), z.any()).optional(),
      ipAddress: z.string().optional(),
      userAgent: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Audit] Logging event:', input.action, input.resource);

    const auditLog = {
      id: `AUDIT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: ctx.user?.id || 'ANONYMOUS',
      userName: ctx.user?.name || 'Anonymous',
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      details: input.details,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      timestamp: new Date().toISOString(),
    };

    console.log('[Audit] Event logged:', auditLog.id);

    return {
      success: true,
      auditLogId: auditLog.id,
    };
  });

export const getAuditLogsProcedure = protectedProcedure
  .input(
    z.object({
      userId: z.string().optional(),
      resource: z.string().optional(),
      action: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(50),
    })
  )
  .query(async ({ input }) => {
    console.log('[Audit] Fetching audit logs:', input);

    const mockLogs = [
      {
        id: 'AUDIT_001',
        userId: 'USER_001',
        userName: 'Ramesh Kumar',
        action: 'UPDATE',
        resource: 'case',
        resourceId: 'CASE_001',
        details: { status: 'under_investigation', assignedTo: 'USER_001' },
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'AUDIT_002',
        userId: 'USER_002',
        userName: 'Priya Sharma',
        action: 'READ',
        resource: 'complaint',
        resourceId: 'COMP_12345',
        details: { caseId: 'CASE_001' },
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: 'AUDIT_003',
        userId: 'ADMIN_001',
        userName: 'Admin User',
        action: 'CREATE',
        resource: 'user',
        resourceId: 'USER_003',
        details: { role: 'investigator', department: 'HR' },
        ipAddress: '192.168.1.102',
        userAgent: 'Mozilla/5.0',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ];

    let filteredLogs = mockLogs;

    if (input.userId) {
      filteredLogs = filteredLogs.filter((log) => log.userId === input.userId);
    }

    if (input.resource) {
      filteredLogs = filteredLogs.filter((log) => log.resource === input.resource);
    }

    if (input.action) {
      filteredLogs = filteredLogs.filter((log) => log.action === input.action);
    }

    const total = filteredLogs.length;
    const startIndex = (input.page - 1) * input.limit;
    const endIndex = startIndex + input.limit;
    const paginatedLogs = filteredLogs.slice(startIndex, endIndex);

    return {
      logs: paginatedLogs,
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
    };
  });
