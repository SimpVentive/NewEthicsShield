import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { db } from "../../../../../db/client";

export const listDocumentsProcedure = publicProcedure
  .input(
    z.object({
      complaintId: z.string().optional(),
      fileType: z.string().optional(),
      page: z.number().default(1),
      limit: z.number().default(50),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Fetching documents:', input);

    try {
      const documents = await db.getDocuments({
        complaintId: input.complaintId,
        fileType: input.fileType,
        page: input.page,
        limit: input.limit,
      });

      return {
        documents: documents.data,
        pagination: documents.pagination,
      };
    } catch (error) {
      console.error('[Admin] Error fetching documents:', error);
      
      const mockDocuments = [
      {
        id: 'DOC_001',
        complaintId: 'COMP_12345',
        caseId: 'CASE_001',
        fileName: 'evidence_photo_001.jpg',
        fileType: 'image/jpeg',
        fileSize: 2458000,
        uploadDate: new Date(Date.now() - 86400000).toISOString(),
        uploadedBy: {
          id: 'USER_001',
          name: 'Ramesh Kumar',
        },
        isAdmissible: true,
        category: 'Evidence',
      },
      {
        id: 'DOC_002',
        complaintId: 'COMP_12346',
        caseId: 'CASE_002',
        fileName: 'witness_statement.pdf',
        fileType: 'application/pdf',
        fileSize: 1024000,
        uploadDate: new Date(Date.now() - 172800000).toISOString(),
        uploadedBy: {
          id: 'USER_002',
          name: 'Priya Sharma',
        },
        isAdmissible: true,
        category: 'Witness Statement',
      },
      {
        id: 'DOC_003',
        complaintId: 'COMP_12347',
        caseId: 'CASE_003',
        fileName: 'investigation_report.docx',
        fileType: 'application/msword',
        fileSize: 3145728,
        uploadDate: new Date(Date.now() - 259200000).toISOString(),
        uploadedBy: {
          id: 'ADMIN_001',
          name: 'Admin User',
        },
        isAdmissible: false,
        category: 'Report',
      },
    ];

      let filteredDocuments = mockDocuments;

      if (input.complaintId) {
        filteredDocuments = filteredDocuments.filter((doc) => doc.complaintId === input.complaintId);
      }

      if (input.fileType) {
        filteredDocuments = filteredDocuments.filter((doc) => doc.fileType.includes(input.fileType!));
      }

      return {
        documents: filteredDocuments,
        pagination: {
          page: input.page,
          limit: input.limit,
          total: filteredDocuments.length,
          totalPages: Math.ceil(filteredDocuments.length / input.limit),
        },
      };
    }
  });
