import { z } from 'zod';
import { publicProcedure, protectedProcedure, userProcedure } from '../../../create-context';
import { confidentialityRepository } from '../../../../db/confidentiality-repository';
import { SECTION_16_DECLARATION_TEXT } from '../../../../db/confidentiality-types';
import type { PoshRole, BreachSeverity, BreachStatus, ConfidentialityEventType } from '../../../../db/confidentiality-types';
import { TRPCError } from '@trpc/server';

export const checkAccessProcedure = userProcedure
  .input(z.object({ caseId: z.string() }))
  .query(async ({ input, ctx }) => {
    const userId = ctx.user!.id;
    const result = await confidentialityRepository.checkAccess(userId, input.caseId);

    await confidentialityRepository.logAccess({
      userId,
      userRole: result.role || 'unknown',
      caseId: input.caseId,
      eventType: 'case_viewed',
      resourceType: 'case',
      resourceId: input.caseId,
      accessLevel: result.accessLevel,
      wasAuthorized: result.hasAccess,
    });

    return result;
  });

export const getDeclarationProcedure = userProcedure
  .input(z.object({ caseId: z.string() }))
  .query(async ({ input, ctx }) => {
    const userId = ctx.user!.id;
    const declaration = await confidentialityRepository.getDeclaration(userId, input.caseId);
    return {
      declaration: declaration ? {
        id: declaration.id,
        status: declaration.status,
        signedAt: declaration.signed_at?.toISOString() ?? null,
        expiresAt: declaration.expires_at.toISOString(),
        declarationText: declaration.declaration_text,
      } : null,
      templateText: SECTION_16_DECLARATION_TEXT,
    };
  });

export const createAndSignDeclarationProcedure = userProcedure
  .input(z.object({
    caseId: z.string(),
    digitalSignature: z.string().min(3),
    ipAddress: z.string().optional(),
    userAgent: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const userId = ctx.user!.id;
    const role = await confidentialityRepository.getUserCaseRole(userId, input.caseId);

    if (!role) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'You do not have a role assigned for this case',
      });
    }

    const rules = confidentialityRepository.getAccessRules(role);
    if (!rules.requires_declaration) {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Your role does not require a confidentiality declaration',
      });
    }

    const declaration = await confidentialityRepository.createDeclaration({
      userId,
      caseId: input.caseId,
      declarationText: SECTION_16_DECLARATION_TEXT,
      expiresInDays: rules.max_access_duration_hours
        ? Math.ceil(rules.max_access_duration_hours / 24)
        : 30,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
    });

    const signed = await confidentialityRepository.signDeclaration(
      declaration.id,
      input.digitalSignature
    );

    return {
      success: true,
      declarationId: signed.id,
      signedAt: signed.signed_at?.toISOString(),
      expiresAt: signed.expires_at.toISOString(),
      message: 'Confidentiality declaration signed successfully. You now have access to this case.',
    };
  });

export const revokeDeclarationProcedure = protectedProcedure
  .input(z.object({
    declarationId: z.string(),
    reason: z.string().min(10),
  }))
  .mutation(async ({ input, ctx }) => {
    await confidentialityRepository.revokeDeclaration(
      input.declarationId,
      ctx.user!.id,
      input.reason
    );
    return { success: true, message: 'Declaration revoked successfully' };
  });

export const logAccessEventProcedure = userProcedure
  .input(z.object({
    caseId: z.string(),
    eventType: z.enum([
      'case_viewed', 'case_detail_accessed', 'document_viewed',
      'document_downloaded', 'identity_accessed', 'report_exported',
      'screenshot_attempted', 'unauthorized_access',
    ]),
    resourceType: z.string(),
    resourceId: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const userId = ctx.user!.id;
    const access = await confidentialityRepository.checkAccess(userId, input.caseId);

    const isScreenshot = input.eventType === 'screenshot_attempted';
    const isUnauthorized = input.eventType === 'unauthorized_access' || !access.hasAccess;

    await confidentialityRepository.logAccess({
      userId,
      userRole: access.role || 'unknown',
      caseId: input.caseId,
      eventType: input.eventType as ConfidentialityEventType,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      accessLevel: access.accessLevel,
      wasAuthorized: !isUnauthorized && !isScreenshot,
      metadata: input.metadata,
    });

    if (isScreenshot) {
      await confidentialityRepository.createBreachAlert({
        caseId: input.caseId,
        triggeredByUserId: userId,
        eventType: 'screenshot_attempted',
        severity: 'critical',
        description: `Screenshot/screen capture attempted by user ${ctx.user!.name} (${userId}) on case ${input.caseId}`,
        evidence: {
          resourceType: input.resourceType,
          resourceId: input.resourceId,
          timestamp: new Date().toISOString(),
          ...input.metadata,
        },
      });
    }

    return {
      success: true,
      wasAuthorized: !isUnauthorized && !isScreenshot,
      breachTriggered: isScreenshot || isUnauthorized,
    };
  });

export const getAccessLogsProcedure = protectedProcedure
  .input(z.object({
    caseId: z.string().optional(),
    userId: z.string().optional(),
    eventType: z.string().optional(),
    unauthorizedOnly: z.boolean().optional(),
    fromDate: z.string().optional(),
    toDate: z.string().optional(),
    page: z.number().default(1),
    limit: z.number().default(50),
  }))
  .query(async ({ input }) => {
    const result = await confidentialityRepository.getAccessLogs({
      caseId: input.caseId,
      userId: input.userId,
      eventType: input.eventType as ConfidentialityEventType | undefined,
      wasAuthorized: input.unauthorizedOnly ? false : undefined,
      fromDate: input.fromDate ? new Date(input.fromDate) : undefined,
      toDate: input.toDate ? new Date(input.toDate) : undefined,
      limit: input.limit,
      offset: (input.page - 1) * input.limit,
    });

    return {
      logs: result.logs.map((log: any) => ({
        id: log.id,
        userId: log.user_id,
        userName: log.user_name || 'Unknown',
        userRole: log.user_role,
        caseId: log.case_id,
        eventType: log.event_type,
        resourceType: log.resource_type,
        resourceId: log.resource_id,
        accessLevel: log.access_level,
        wasAuthorized: log.was_authorized,
        timestamp: log.timestamp,
        metadata: log.metadata,
      })),
      total: result.total,
      page: input.page,
      limit: input.limit,
      totalPages: Math.ceil(result.total / input.limit),
    };
  });

export const getBreachAlertsProcedure = protectedProcedure
  .input(z.object({
    caseId: z.string().optional(),
    severity: z.enum(['low', 'medium', 'high', 'critical']).optional(),
    status: z.enum(['detected', 'investigating', 'confirmed', 'resolved', 'false_alarm']).optional(),
    limit: z.number().default(50),
  }))
  .query(async ({ input }) => {
    const alerts = await confidentialityRepository.getBreachAlerts({
      caseId: input.caseId,
      severity: input.severity as BreachSeverity | undefined,
      status: input.status as BreachStatus | undefined,
      limit: input.limit,
    });

    return {
      alerts: alerts.map((alert: any) => ({
        id: alert.id,
        caseId: alert.case_id,
        triggeredBy: {
          userId: alert.triggered_by_user_id,
          name: alert.triggered_by_name || 'Unknown',
        },
        eventType: alert.event_type,
        severity: alert.severity,
        status: alert.status,
        description: alert.description,
        evidence: alert.evidence,
        investigatedBy: alert.investigated_by,
        investigationNotes: alert.investigation_notes,
        resolvedAt: alert.resolved_at,
        createdAt: alert.created_at,
      })),
    };
  });

export const updateBreachAlertProcedure = protectedProcedure
  .input(z.object({
    alertId: z.string(),
    status: z.enum(['detected', 'investigating', 'confirmed', 'resolved', 'false_alarm']),
    notes: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    await confidentialityRepository.updateBreachAlertStatus(
      input.alertId,
      input.status as BreachStatus,
      ctx.user!.id,
      input.notes
    );
    return { success: true, message: `Breach alert status updated to ${input.status}` };
  });

export const assignCaseRoleProcedure = protectedProcedure
  .input(z.object({
    userId: z.string(),
    caseId: z.string(),
    role: z.enum(['complainant', 'respondent', 'icc_member', 'external_member', 'admin', 'legal_viewer', 'presiding_officer']),
  }))
  .mutation(async ({ input, ctx }) => {
    await confidentialityRepository.assignCaseRole({
      userId: input.userId,
      caseId: input.caseId,
      role: input.role as PoshRole,
      assignedBy: ctx.user!.id,
    });

    await confidentialityRepository.logAccess({
      userId: ctx.user!.id,
      userRole: 'admin',
      caseId: input.caseId,
      eventType: 'case_detail_accessed',
      resourceType: 'case_role_assignment',
      accessLevel: 'full',
      wasAuthorized: true,
      metadata: { assignedUserId: input.userId, role: input.role },
    });

    return { success: true, message: `Role ${input.role} assigned successfully` };
  });

export const getCaseRoleAssignmentsProcedure = protectedProcedure
  .input(z.object({ caseId: z.string() }))
  .query(async ({ input }) => {
    const assignments = await confidentialityRepository.getCaseRoleAssignments(input.caseId);
    return { assignments };
  });
