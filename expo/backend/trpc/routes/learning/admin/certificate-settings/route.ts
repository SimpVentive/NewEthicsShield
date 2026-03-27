import { publicProcedure, protectedProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const getCertificateSettingsProcedure = publicProcedure.query(async () => {
  const mysql = getMySQL();

  try {
    const settings = await mysql.queryOne<{
      include_logo: number;
      logo_url: string | null;
      company_name: string | null;
      signatory_name: string | null;
      signatory_title: string | null;
    }>(
      `SELECT include_logo, logo_url, company_name, signatory_name, signatory_title 
       FROM certificate_settings 
       WHERE id = 1`
    );

    if (settings) {
      return {
        includeLogo: Boolean(settings.include_logo),
        logoUrl: settings.logo_url || '',
        companyName: settings.company_name || 'ETHICSSHIELD',
        signatoryName: settings.signatory_name || 'Venkat',
        signatoryTitle: settings.signatory_title || 'CHRO, ACME Enterprises',
      };
    }
  } catch (err) {
    console.log("[getCertificateSettings] Table may not exist yet, returning defaults:", err);
  }

  return {
    includeLogo: false,
    logoUrl: '',
    companyName: 'ETHICSSHIELD',
    signatoryName: 'Venkat',
    signatoryTitle: 'CHRO, ACME Enterprises',
  };
});

export const updateCertificateSettingsProcedure = protectedProcedure
  .input(
    z.object({
      includeLogo: z.boolean(),
      logoUrl: z.string().optional(),
      companyName: z.string().optional(),
      signatoryName: z.string().optional(),
      signatoryTitle: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    const mysql = getMySQL();

    try {
      await mysql.execute(
        `CREATE TABLE IF NOT EXISTS certificate_settings (
          id INT PRIMARY KEY DEFAULT 1,
          include_logo TINYINT(1) DEFAULT 0,
          logo_url TEXT,
          company_name VARCHAR(255) DEFAULT 'ETHICSSHIELD',
          signatory_name VARCHAR(255) DEFAULT 'Venkat',
          signatory_title VARCHAR(255) DEFAULT 'CHRO, ACME Enterprises',
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`
      );

      await mysql.execute(
        `INSERT INTO certificate_settings (id, include_logo, logo_url, company_name, signatory_name, signatory_title)
         VALUES (1, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           include_logo = VALUES(include_logo),
           logo_url = VALUES(logo_url),
           company_name = VALUES(company_name),
           signatory_name = VALUES(signatory_name),
           signatory_title = VALUES(signatory_title)`,
        [
          input.includeLogo ? 1 : 0,
          input.logoUrl || '',
          input.companyName || 'ETHICSSHIELD',
          input.signatoryName || 'Venkat',
          input.signatoryTitle || 'CHRO, ACME Enterprises',
        ]
      );

      console.log("[updateCertificateSettings] Settings saved:", input);

      return {
        success: true,
        message: "Certificate settings updated successfully",
      };
    } catch (err) {
      console.error("[updateCertificateSettings] Error:", err);
      throw new Error("Failed to update certificate settings");
    }
  });
