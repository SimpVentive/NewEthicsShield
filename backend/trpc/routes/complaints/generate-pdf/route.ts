import { z } from 'zod';
import { publicProcedure } from '../../../create-context';
import { getMySQL } from '../../../../db/mysql-client';

const generatePDFSchema = z.object({
  complaintId: z.string(),
});

export const generatePDFProcedure = publicProcedure
  .input(generatePDFSchema)
  .mutation(async ({ input }: { input: z.infer<typeof generatePDFSchema> }) => {
    console.log('[PDF Generation] Generating PDF for:', input.complaintId);

    try {
      const mysql = getMySQL();
      let reportData = null;
      let reportType = 'complaint';

      if (input.complaintId.startsWith('SAFE-')) {
        reportType = 'safety';
        reportData = await mysql.queryOne(
          'SELECT * FROM safety_reports WHERE report_id = ?',
          [input.complaintId]
        );
      } else {
        reportData = await mysql.queryOne(
          'SELECT * FROM complaints WHERE complaint_id = ?',
          [input.complaintId]
        );
      }

      if (!reportData) {
        throw new Error('Report not found');
      }

      let pdfContent = '';

      if (reportType === 'safety') {
        const categories = JSON.parse(reportData.categories || '[]');
        const categoryNames = categories.map((c: any) => c.name).join(', ');
        
        pdfContent = `
ETHICS SHIELD - SAFETY REPORT SUMMARY
======================================

Report Reference: ${reportData.report_id}
Tracking ID: ${reportData.tracking_id}
Date Submitted: ${new Date(reportData.submitted_at).toLocaleDateString()}

REPORT DETAILS
--------------
Title: ${reportData.title}
Location: ${reportData.location}
Incident Date: ${new Date(reportData.incident_date).toLocaleDateString()}
Incident Time: ${reportData.incident_time || 'Not specified'}
Severity: ${reportData.severity?.toUpperCase()}
Status: ${reportData.status}

SAFETY CATEGORIES
-----------------
${categoryNames}

DESCRIPTION
-----------
${reportData.description}

PERSON INVOLVED
---------------
${reportData.person_involved || 'Not specified'}

NEXT STEPS
----------
1. Your report will be reviewed within 24-48 hours
2. A safety investigator will be assigned to your case
3. You will receive updates on the investigation progress
4. All information will be handled confidentially

CONTACT INFORMATION
-------------------
Email: safety@company.com
Phone: +91 40 1234 5678

IMPORTANT NOTES
---------------
- This report is confidential
- Keep this reference number for tracking
- You can check status anytime on the portal

Generated on: ${new Date().toISOString()}
        `;
      } else {
        pdfContent = `
ETHICS SHIELD - COMPLAINT REPORT SUMMARY
========================================

Complaint Reference: ${input.complaintId}
Date Submitted: ${new Date().toLocaleDateString()}

COMPLAINT DETAILS
-----------------
Status: Under Review
Category: [REDACTED]
Description: [REDACTED]

NEXT STEPS
----------
1. Your report will be reviewed within 24-48 hours
2. An investigator will be assigned to your case
3. You will receive updates via your preferred channel
4. All information will be handled confidentially

CONTACT INFORMATION
-------------------
Email: ethics@company.com
Phone: +91 40 1234 5678

IMPORTANT NOTES
---------------
- This report is confidential
- Keep this reference number for tracking
- You can check status anytime on the portal

Generated on: ${new Date().toISOString()}
        `;
      }

      const pdfBase64 = Buffer.from(pdfContent).toString('base64');

      console.log('[PDF Generation] PDF generated successfully for:', input.complaintId);

      return {
        success: true,
        pdfBase64,
      };
    } catch (error) {
      console.error('[PDF Generation] Error:', error);
      throw new Error('Failed to generate PDF. Please try again.');
    }
  });
