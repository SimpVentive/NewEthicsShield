import { z } from 'zod';
import { protectedProcedure } from '../../../create-context';
import { MySQLRepository } from '../../../../db/mysql-repository';
import PDFDocument from 'pdfkit';


export const exportAnnualReportPDFProcedure = protectedProcedure
  .input(
    z.object({
      year: z.number().min(2000).max(2100),
      organizationId: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    const repository = new MySQLRepository();

    const startDate = `${input.year}-01-01`;
    const endDate = `${input.year}-12-31`;

    const reportData = await repository.getAnnualReportData({
      startDate,
      endDate,
      organizationId: input.organizationId,
    });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];

    const splitText = (text: string, width: number) => {
      const raw = String(text ?? '').trim() || '—';
      const words = raw.split(/\s+/);
      const lines: string[] = [];
      let current = '';

      const flushCurrent = () => {
        if (current) {
          lines.push(current);
          current = '';
        }
      };

      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;

        if (doc.widthOfString(candidate) <= width) {
          current = candidate;
        } else {
          flushCurrent();

          if (doc.widthOfString(word) <= width) {
            current = word;
          } else {
            let broken = '';
            for (const char of word) {
              const trial = broken + char;
              if (doc.widthOfString(trial) <= width || broken === '') {
                broken = trial;
              } else {
                lines.push(broken);
                broken = char;
              }
            }
            current = broken;
          }
        }
      }

      flushCurrent();
      return lines.length ? lines : ['—'];
    };

    const ensurePageSpace = (requiredHeight: number) => {
      if (doc.y + requiredHeight > 720) {
        doc.addPage();
      }
    };

    const drawKeyValueTable = (rows: Array<[string, string]>, leftWidth = 400, rightWidth = 95) => {
      rows.forEach(([left, right]) => {
        const leftLines = splitText(left, leftWidth - 12);
        const rightLines = splitText(right, rightWidth - 12);
        const rowHeight = Math.max(24, leftLines.length * 12, rightLines.length * 12) + 14;

        ensurePageSpace(rowHeight + 10);
        const y = doc.y;

        doc.rect(50, y, leftWidth, rowHeight).stroke();
        doc.rect(50 + leftWidth, y, rightWidth, rowHeight).stroke();

        doc.text(leftLines.join('\n'), 56, y + 8, {
          width: leftWidth - 12,
          align: 'left',
          lineGap: 2,
        });

        doc.text(rightLines.join('\n'), 56 + leftWidth, y + 8, {
          width: rightWidth - 12,
          align: 'center',
          lineGap: 2,
        });

        doc.y = y + rowHeight + 2;
      });
    };

    const drawGridTable = (
      headers: string[],
      rows: string[][],
      widths: number[],
      headerFont = 'Helvetica-Bold',
      bodyFont = 'Helvetica'
    ) => {
      const totalWidth = widths.reduce((sum, width) => sum + width, 0);
      const startX = 50;

      const getRowHeight = (values: string[]) => {
        const lineCounts = values.map((value, index) => {
          const text = String(value ?? '—').trim() || '—';
          return splitText(text, widths[index] - 12).length;
        });
        return Math.max(20, ...lineCounts) * 12 + 16;
      };

      const headerHeight = getRowHeight(headers);
      ensurePageSpace(headerHeight + 8);
      let y = doc.y;

      doc.font(headerFont);
      widths.forEach((width, index) => {
        const x = startX + widths.slice(0, index).reduce((sum, current) => sum + current, 0);
        const cellValue = headers[index] ?? '';
        doc.rect(x, y, width, headerHeight).stroke();
        doc.text(cellValue, x + 6, y + 8, {
          width: width - 12,
          align: index === widths.length - 1 ? 'center' : 'left',
          lineGap: 2,
        });
      });

      y += headerHeight;
      doc.font(bodyFont);

      rows.forEach((row) => {
        const rowHeight = getRowHeight(row);
        ensurePageSpace(rowHeight + 8);

        widths.forEach((width, index) => {
          const x = startX + widths.slice(0, index).reduce((sum, current) => sum + current, 0);
          const cellValue = row[index] ?? '';
          const lines = splitText(cellValue, width - 12);
          doc.rect(x, y, width, rowHeight).stroke();
          doc.text(lines.join('\n'), x + 6, y + 8, {
            width: width - 12,
            align: index === widths.length - 1 ? 'center' : 'left',
            lineGap: 2,
          });
        });

        y += rowHeight;
      });

      doc.y = y + 8;
      return totalWidth;
    };

    doc.on('data', (chunk) => chunks.push(chunk));

    doc.fontSize(11).font('Helvetica-Bold');
    doc.text('Subject: ', { continued: true });
    doc.font('Helvetica');
    doc.text(
      'Submission of Annual Report as per the requirement of Section 21 (1) of Sexual Harassment of Woman at Workplace (Prevention, Prohibition and Redressal) Act, 2013 (herein after referred to as the Act)'
    );

    doc.moveDown(2);
    doc.text('Respected Sir/Madam,');
    doc.moveDown();

    doc.text(
      `We hereby submit the Report of the Internal Complaints Committee of ${reportData.organizationName}, having registered office at ${reportData.registeredOffice}`
    );

    doc.moveDown(2);
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Disclosure prescribed under the Act');
    doc.moveDown();

    const disclosureRows = [
      [
        `No. of complaints of sexual harassment received during the period January 1, ${input.year} to December 31, ${input.year}`,
        reportData.totalComplaints.toString(),
      ],
      ['No. of complaints disposed off', reportData.disposedComplaints.toString()],
      ['No. of cases pending for more than 90 days', reportData.casesPending90Days.toString()],
      ['Nature of action taken by the employer', reportData.natureOfAction],
      [
        'No. of workshops or awareness programs against sexual harassment carried out',
        reportData.workshopsCount.toString(),
      ],
    ];

    doc.fontSize(10).font('Helvetica');
    disclosureRows.forEach(([left, right]) => {
      doc.text(`${left}: ${right}`, {
        width: 500,
        indent: 0,
        lineGap: 4,
      });
      doc.moveDown(0.35);
    });

    doc.moveDown(1);
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Details of Complaints Received');
    doc.moveDown(0.4);

    if (reportData.complaintsDetails.length > 0) {
      reportData.complaintsDetails.forEach((complaint, index) => {
        doc.fontSize(10).font('Helvetica');
        doc.text(`${index + 1}. Date of Complaint: ${complaint.dateOfComplaint}`);
        doc.text(`   Date of Final Report: ${complaint.dateOfFinalReport || 'Pending'}`);
        doc.text(`   Action Recommended: ${complaint.actionRecommended || 'Pending'}`);
        doc.moveDown(0.35);
      });
    } else {
      doc.fontSize(10).font('Helvetica');
      doc.text('Not Applicable');
    }

    doc.moveDown(1);
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Details of Workshops');
    doc.moveDown(0.4);

    if (reportData.workshopsDetails.length > 0) {
      reportData.workshopsDetails.forEach((workshop, index) => {
        doc.fontSize(10).font('Helvetica');
        doc.text(`${index + 1}. Date: ${workshop.date}`);
        doc.text(`   Description: ${workshop.description}`);
        doc.text(`   Employees covered: ${workshop.employeesCovered}`);
        doc.moveDown(0.35);
      });
    } else {
      doc.fontSize(10).font('Helvetica');
      doc.text('No workshops conducted');
    }

    if (reportData.committeeMembers.length > 0) {
      doc.addPage();
      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('Details of Internal Complaints Committee');
      doc.moveDown(0.5);

      reportData.committeeMembers.forEach((member, index) => {
        doc.fontSize(10).font('Helvetica');
        doc.text(`${index + 1}. Name: ${member.name}`);
        doc.text(`   Designation: ${member.designation}`);
        doc.text(`   Contact Details: ${member.contactDetails}`);
        doc.text(`   Type: ${member.memberType}`);
        doc.moveDown(0.35);
      });
    }

    doc.moveDown(1);
    doc.fontSize(10).font('Helvetica');
    doc.text(
      'The report has been prepared in compliance of Section 21 (1) of Sexual Harassment of Woman at Workplace (Prevention, Prohibition and Redressal) Act, 2013.'
    );

    doc.moveDown(2);
    doc.text(`For ${reportData.organizationName}`);
    doc.moveDown(3);
    doc.text('___________________________________');
    doc.text('Ms...............................');
    doc.text('Presiding Officer');
    doc.text('(Internal Complaints Committee)');

    doc.end();

    return new Promise<string>((resolve, reject) => {
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(chunks);
        const base64PDF = pdfBuffer.toString('base64');
        resolve(base64PDF);
      });

      doc.on('error', (error) => {
        reject(error);
      });
    });
  });
