import { publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const createPolicyProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string(),
      title: z.string(),
      content: z.string(),
      language: z.enum(["en", "hi", "te"]).default("en"),
      version: z.string(),
      effectiveDate: z.string(),
      nextReviewDate: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("[createPolicy] Creating policy:", input.trainingType, input.title);
    const mysql = getMySQL();

    try {
      const id = mysql.generateUUID();
      await mysql.execute(
        `INSERT INTO training_policies (id, training_type, title, content, language, version, effective_date, next_review_date, is_active, last_updated)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE, NOW())`,
        [id, input.trainingType, input.title, input.content, input.language, input.version, input.effectiveDate, input.nextReviewDate || null]
      );

      console.log("[createPolicy] Created policy:", id);
      return { success: true, id, message: "Policy created successfully" };
    } catch (error) {
      console.error("[createPolicy] Error:", error);
      throw new Error("Failed to create policy");
    }
  });
