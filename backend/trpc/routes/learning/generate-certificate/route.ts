import { publicProcedure } from "../../../create-context";
import { z } from "zod";

export const generateCertificateProcedure = publicProcedure
  .input(
    z.object({
      quizResultId: z.string(),
      employeeName: z.string(),
    })
  )
  .mutation(async ({ input }) => {
    console.log("Generating certificate for:", input);

    const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return {
      success: true,
      certificateId,
      downloadUrl: `/api/certificates/${certificateId}.pdf`,
      message: "Certificate generated successfully",
    };
  });
