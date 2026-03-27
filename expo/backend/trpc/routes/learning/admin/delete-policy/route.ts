import { publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const deletePolicyProcedure = publicProcedure
  .input(
    z.object({
      id: z.string(),
      hardDelete: z.boolean().default(false),
    })
  )
  .mutation(async ({ input }) => {
    console.log("[deletePolicy] Deleting policy:", input.id, "hard:", input.hardDelete);
    const mysql = getMySQL();

    try {
      if (input.hardDelete) {
        await mysql.execute(`DELETE FROM training_policies WHERE id = ?`, [input.id]);
        console.log("[deletePolicy] Hard deleted policy:", input.id);
      } else {
        await mysql.execute(`UPDATE training_policies SET is_active = FALSE, last_updated = NOW() WHERE id = ?`, [input.id]);
        console.log("[deletePolicy] Soft deleted policy:", input.id);
      }

      return { success: true, message: "Policy deleted successfully" };
    } catch (error) {
      console.error("[deletePolicy] Error:", error);
      throw new Error("Failed to delete policy");
    }
  });
