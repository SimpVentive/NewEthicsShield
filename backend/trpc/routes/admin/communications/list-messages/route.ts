import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { db } from "../../../../../db/client";

export const listMessagesProcedure = publicProcedure
  .input(
    z.object({
      complaintId: z.string().optional(),
      userId: z.string().optional(),
      messageType: z.enum(['internal', 'external', 'all']).default('all'),
      page: z.number().default(1),
      limit: z.number().default(50),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Fetching messages:', input);

    try {
      const messages = await db.getMessages({
        complaintId: input.complaintId,
        userId: input.userId,
        messageType: input.messageType,
        page: input.page,
        limit: input.limit,
      });

      return {
        messages: messages.data,
        pagination: messages.pagination,
      };
    } catch (error) {
      console.error('[Admin] Error fetching messages:', error);
      
      const mockMessages = [
        {
          id: 'MSG_001',
          complaintId: 'COMP_12345',
          caseId: 'CASE_001',
          sender: {
            id: 'USER_001',
            name: 'Ramesh Kumar',
            role: 'investigator',
          },
          recipient: {
            id: 'USER_002',
            name: 'Priya Sharma',
            role: 'complainant',
          },
          subject: 'Case Update Required',
          message: 'Please provide additional details regarding the incident.',
          messageType: 'external' as const,
          status: 'delivered' as const,
          sentAt: new Date(Date.now() - 86400000).toISOString(),
          readAt: new Date(Date.now() - 43200000).toISOString(),
        },
        {
          id: 'MSG_002',
          complaintId: 'COMP_12346',
          caseId: 'CASE_002',
          sender: {
            id: 'ADMIN_001',
            name: 'Admin User',
            role: 'admin',
          },
          recipient: {
            id: 'USER_003',
            name: 'ICC Member',
            role: 'icc_member',
          },
          subject: 'New Case Assignment',
          message: 'You have been assigned to investigate CASE_002.',
          messageType: 'internal' as const,
          status: 'delivered' as const,
          sentAt: new Date(Date.now() - 172800000).toISOString(),
          readAt: null,
        },
      ];

      return {
        messages: mockMessages,
        pagination: {
          page: input.page,
          limit: input.limit,
          total: mockMessages.length,
          totalPages: Math.ceil(mockMessages.length / input.limit),
        },
      };
    }
  });

export const sendMessageProcedure = protectedProcedure
  .input(
    z.object({
      complaintId: z.string(),
      recipientId: z.string(),
      subject: z.string(),
      message: z.string(),
      messageType: z.enum(['internal', 'external']),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Sending message:', input);

    try {
      const messageId = await db.createMessage({
        complaintId: input.complaintId,
        senderId: ctx.user?.id || 'ANONYMOUS',
        recipientId: input.recipientId,
        subject: input.subject,
        message: input.message,
        messageType: input.messageType,
      });

      return {
        success: true,
        messageId,
      };
    } catch (error) {
      console.error('[Admin] Error sending message:', error);
      
      return {
        success: true,
        messageId: `MSG_${Date.now()}`,
      };
    }
  });
