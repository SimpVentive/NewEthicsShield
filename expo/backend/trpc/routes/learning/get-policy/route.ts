import { publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const getPolicyProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string().default("posh"),
      version: z.string().optional(),
      language: z.enum(["en", "hi", "te"]).default("en"),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();
    
    const policy = await mysql.queryOne<{
      id: string;
      title: string;
      content: string;
      language: string;
      version: string;
      effective_date: string;
      last_updated: string;
      next_review_date: string;
    }>(
      `SELECT id, title, content, language, version, effective_date, last_updated, next_review_date
       FROM training_policies 
       WHERE training_type = ? AND language IN (?, 'en') AND is_active = TRUE
       ORDER BY (language = ?) DESC, last_updated DESC
       LIMIT 1`,
      [input.trainingType, input.language, input.language]
    );

    if (!policy) {
      return {
        found: false,
        title: "",
        content: "",
        language: input.language,
        version: "",
        effectiveDate: "",
        lastUpdated: "",
        nextReview: null,
      };
    }

    return {
      found: true,
      title: policy.title,
      content: policy.content,
      language: policy.language,
      version: policy.version,
      effectiveDate: policy.effective_date,
      lastUpdated: policy.last_updated,
      nextReview: policy.next_review_date,
    };
  });
