import { protectedProcedure, publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const listDocumentsProcedure = protectedProcedure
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
    const mysql = getMySQL();
    const offset = (input.page - 1) * input.limit;

    let query = `
      SELECT d.*, c.complaint_id as case_id, u.name as uploaded_by_name
      FROM documents d
      LEFT JOIN complaints c ON d.complaint_id = c.id
      LEFT JOIN users u ON d.uploaded_by = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (input.complaintId) {
      query += ' AND c.complaint_id = ?';
      params.push(input.complaintId);
    }

    if (input.fileType) {
      query += ' AND d.file_type LIKE ?';
      params.push(`%${input.fileType}%`);
    }

    const countQuery = `SELECT COUNT(*) as total FROM (${query}) as counted`;
    const totalResult = await mysql.queryOne<any>(countQuery, params);
    const total = totalResult?.total || 0;

    query += ' ORDER BY d.upload_date DESC LIMIT ? OFFSET ?';
    params.push(input.limit, offset);

    const documents = await mysql.query<any>(query, params);

    return {
      documents: documents.map((d: any) => ({
        id: d.id,
        complaintId: d.complaint_id,
        caseId: d.case_id,
        fileName: d.file_name,
        fileType: d.file_type,
        fileSize: d.file_size,
        filePath: d.file_path,
        uploadDate: d.upload_date,
        uploadedBy: {
          id: d.uploaded_by,
          name: d.uploaded_by_name || 'Unknown',
        },
        isAdmissible: d.is_admissible,
        category: d.category,
      })),
      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages: Math.ceil(total / input.limit),
      },
    };
  });
