import { publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const getPolicyProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.enum(["posh", "safety", "code_of_conduct"]).default("posh"),
      version: z.string().optional(),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    
    const policy = await mysql.queryOne<{
      id: string;
      title: string;
      content: string;
      version: string;
      effective_date: string;
      last_updated: string;
      next_review_date: string;
    }>(
      `SELECT id, title, content, version, effective_date, last_updated, next_review_date
       FROM training_policies 
       WHERE training_type = ? AND is_active = TRUE
       ORDER BY last_updated DESC
       LIMIT 1`,
      [input.trainingType]
    );

    if (!policy) {
      return {
        content: "# Policy not found\n\nNo policy is currently available for this training type.",
        version: "0.0",
        effectiveDate: new Date().toISOString().split('T')[0],
        lastUpdated: new Date().toISOString().split('T')[0],
      };
    }

    return {
      content: policy.content,
      version: policy.version,
      effectiveDate: policy.effective_date,
      lastUpdated: policy.last_updated,
      nextReview: policy.next_review_date,
    };
  });
