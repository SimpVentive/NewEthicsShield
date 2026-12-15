import { publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const listPoliciesProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string().optional(),
      language: z.enum(["en", "hi", "te"]).optional(),
      includeInactive: z.boolean().default(false),
    }).optional()
  )
  .query(async ({ input }) => {
    console.log("[listPolicies] Fetching all policies, filter:", input);
    const mysql = getMySQL();

    try {
      let sql = `SELECT id, training_type, title, content, language, version, effective_date, last_updated, next_review_date, is_active
                 FROM training_policies`;
      const params: any[] = [];

      const conditions: string[] = [];

      if (input?.trainingType) {
        conditions.push(`training_type = ?`);
        params.push(input.trainingType);
      }

      if (input?.language) {
        conditions.push(`language = ?`);
        params.push(input.language);
      }

      if (!input?.includeInactive) {
        conditions.push(`is_active = TRUE`);
      }

      if (conditions.length > 0) {
        sql += ` WHERE ${conditions.join(' AND ')}`;
      }

      sql += ` ORDER BY training_type ASC, last_updated DESC`;

      const policies = await mysql.query<{
        id: string;
        training_type: string;
        title: string;
        content: string;
        language: string;
        version: string;
        effective_date: string;
        last_updated: string;
        next_review_date: string | null;
        is_active: boolean;
      }>(sql, params);

      console.log("[listPolicies] Found", policies.length, "policies");

      return {
        policies: policies.map((p) => ({
          id: p.id,
          trainingType: p.training_type,
          title: p.title,
          content: p.content,
          language: p.language,
          version: p.version,
          effectiveDate: p.effective_date,
          lastUpdated: p.last_updated,
          nextReviewDate: p.next_review_date,
          isActive: p.is_active,
        })),
      };
    } catch (error) {
      console.error("[listPolicies] Error:", error);
      return { policies: [] };
    }
  });
