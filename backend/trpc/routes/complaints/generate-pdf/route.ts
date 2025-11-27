import { z } from "zod";
import { publicProcedure } from "../../../create-context";
import { getMySQL } from "../../../../db/mysql-client";
import PDFDocument from "pdfkit";

const generatePDFSchema = z.object({
  complaintId: z.string(),
});

// 📌 Helper → Convert PDF Stream → Buffer
function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);
  });
}

export const generatePDFProcedure = publicProcedure
  .input(generatePDFSchema)
  .mutation(async ({ input }: { input: z.infer<typeof generatePDFSchema> }) => {
    console.log("[PDF Generation] Start:", input.complaintId);

    try {
      const mysql = getMySQL();
      let reportData = null;
      let reportType = "complaint";

      if (input.complaintId.startsWith("SAFE-")) {
        reportType = "safety";
        reportData = await mysql.queryOne(
          "SELECT * FROM safety_reports WHERE report_id = ?",
          [input.complaintId]
        );
      } else {
        reportData = await mysql.queryOne(
          "SELECT * FROM complaints WHERE complaint_id = ?",
          [input.complaintId]
        );
      }

      if (!reportData) throw new Error("Report not found");
      // 👉 Create PDF document
      const doc = new PDFDocument({ margin: 40 });
      const bufferPromise = streamToBuffer(doc);

      // --- HEADER ---
      doc.fontSize(18).text(
        reportType === "safety"
          ? "APARNA ETHICS SHIELD - SAFETY REPORT SUMMARY"
          : "APARNA ETHICS SHIELD - COMPLAINT REPORT SUMMARY",
        { underline: true }
      );
      doc.moveDown();

      // --- BODY ---
      if (reportType === "safety") {
        const categories = JSON.parse(reportData.categories || "[]");
        const categoryNames = categories.map((c: any) => c.name).join(", ");

        doc.fontSize(12).text(`Report Reference: ${reportData.report_id}`);
        doc.text(`Tracking ID: ${reportData.tracking_id}`);
        doc.text(`Submitted: ${new Date(reportData.submitted_at).toLocaleDateString()}`);
        doc.moveDown();

        doc.text("REPORT DETAILS", { underline: true });
        doc.text(`Title: ${reportData.title}`);
        doc.text(`Location: ${reportData.location}`);
        doc.text(`Incident Date: ${new Date(reportData.incident_date).toLocaleDateString()}`);
        doc.text(`Incident Time: ${reportData.incident_time || "Not specified"}`);
        doc.text(`Severity: ${reportData.severity?.toUpperCase()}`);
        doc.text(`Status: ${reportData.status}`);
        doc.moveDown();

        doc.text("SAFETY CATEGORIES", { underline: true });
        doc.text(categoryNames);
        doc.moveDown();

        doc.text("DESCRIPTION", { underline: true });
        doc.text(reportData.description);
        doc.moveDown();
      } else {
        const categories = reportData.categories;
        const categoryNames = categories.map((c: any) => c.name).join(", ");

        doc.fontSize(12).text(`Report Reference: ${reportData.complaint_id}`);
        doc.text(`ID: ${reportData.id}`);
        doc.text(`Tracking ID: ${reportData.tracking_id}`);
        doc.text(`Submitted: ${reportData.filing_date}`);
        doc.moveDown();

        doc.text("REPORT DETAILS", { underline: true });
        doc.text(`Title: ${reportData.title}`);
        doc.text(`Location: ${reportData.location}`);
        doc.text(`Incident Date: ${reportData.incident_date}`);
        doc.text(`Severity: ${reportData.severity?.toUpperCase() || "Not specified"}`);
        doc.text(`Status: ${reportData.status}`);
        doc.moveDown();

        doc.text("COMPLAINT CATEGORIES", { underline: true });
        doc.text(categoryNames);
        doc.moveDown();

        doc.text("DESCRIPTION", { underline: true });
        doc.text(reportData.description);
        doc.moveDown();
      }

      // --- FOOTER ---
      doc.moveDown();
      doc.fontSize(10).text(`Generated on: ${new Date().toISOString()}`, {
        align: "right",
      });

      // Finish PDF
      doc.end();
      const buffer = await bufferPromise;

      console.log("[PDF Generation] Success:", input.complaintId);

      return {
        success: true,
        pdfBase64: buffer.toString("base64"),
      };
    } catch (err) {
      console.error("[PDF Generation] Error:", err);
      throw new Error("Failed to generate PDF. Please try again.");
    }
  });
