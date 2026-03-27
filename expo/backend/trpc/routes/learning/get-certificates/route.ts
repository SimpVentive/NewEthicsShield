import { protectedProcedure, userProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const getCertificatesProcedure = userProcedure
  .input(
    z.object({
      trainingType: z.string().optional(),
    }).optional()
  )
  .query(async ({ input, ctx }) => {
    const mysql = getMySQL();
    const userId = ctx.user.id;

    let query = `
      SELECT 
        c.id,
        c.certificate_number,
        c.training_type,
        c.score,
        c.issued_at,
        c.expires_at,
        c.certificate_url,
        u.name as user_name
      FROM training_certificates c
      JOIN users u ON c.user_id = u.id
      WHERE c.user_id = ? AND c.is_active = TRUE
    `;
    const params: any[] = [userId];

    if (input?.trainingType) {
      query += ` AND c.training_type = ?`;
      params.push(input.trainingType);
    }

    query += ` ORDER BY c.issued_at DESC`;

    const certificates = await mysql.query<{
      id: string;
      certificate_number: string;
      training_type: string;
      score: number;
      issued_at: string;
      expires_at: string;
      certificate_url: string;
      user_name: string;
    }>(query, params);

    return {
      certificates: certificates.map((cert) => ({
        id: cert.id,
        certificateNumber: cert.certificate_number,
        title: `${cert.training_type.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())} Training Certification`,
        trainingType: cert.training_type,
        userName: cert.user_name,
        issuedDate: cert.issued_at,
        expiresAt: cert.expires_at,
        score: cert.score,
        downloadUrl: cert.certificate_url,
      })),
    };
  });
