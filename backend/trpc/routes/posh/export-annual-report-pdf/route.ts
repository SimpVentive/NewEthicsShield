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

    const tableData = [
      [
        `No. of Complaints of sexual harassment received during the period January 1, ${input.year} to December 31, ${input.year}`,
        reportData.totalComplaints.toString(),
      ],
      ['No. of complaints disposed off', reportData.disposedComplaints.toString()],
      ['No. of cases pending for more than 90 days', reportData.casesPending90Days.toString()],
      ['Nature of Action taken by the Employer', reportData.natureOfAction],
      [
        'No. of workshops or awareness programs against sexual harassment carried out',
        reportData.workshopsCount.toString(),
      ],
    ];

    doc.fontSize(10).font('Helvetica');
    let y = doc.y;

    tableData.forEach((row) => {
      doc.rect(50, y, 400, 30).stroke();
      doc.rect(450, y, 95, 30).stroke();

      doc.text(row[0], 55, y + 8, { width: 390, height: 20 });
      doc.text(row[1], 455, y + 8, { width: 85, align: 'center' });

      y += 30;
    });

    doc.y = y + 10;

    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Details of Complaints Received');
    doc.moveDown();

    if (reportData.complaintsDetails.length > 0) {
      doc.fontSize(10).font('Helvetica');
      y = doc.y;

      doc.rect(50, y, 150, 25).stroke();
      doc.rect(200, y, 150, 25).stroke();
      doc.rect(350, y, 195, 25).stroke();
      doc.font('Helvetica-Bold');
      doc.text('Date of Complaints', 55, y + 8, { width: 140 });
      doc.text('Date of Final Report', 205, y + 8, { width: 140 });
      doc.text('Action Recommended', 355, y + 8, { width: 185 });
      y += 25;

      doc.font('Helvetica');
      reportData.complaintsDetails.forEach((complaint) => {
        doc.rect(50, y, 150, 25).stroke();
        doc.rect(200, y, 150, 25).stroke();
        doc.rect(350, y, 195, 25).stroke();
        doc.text(complaint.dateOfComplaint, 55, y + 8, { width: 140 });
        doc.text(complaint.dateOfFinalReport || 'Pending', 205, y + 8, { width: 140 });
        doc.text(complaint.actionRecommended || 'Pending', 355, y + 8, { width: 185 });
        y += 25;
      });

      doc.y = y + 10;
    } else {
      doc.fontSize(10).font('Helvetica');
      doc.text('Not Applicable');
    }

    doc.moveDown(2);
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Details of Workshops');
    doc.moveDown();

    if (reportData.workshopsDetails.length > 0) {
      doc.fontSize(10).font('Helvetica');
      y = doc.y;

      doc.rect(50, y, 50, 25).stroke();
      doc.rect(100, y, 100, 25).stroke();
      doc.rect(200, y, 200, 25).stroke();
      doc.rect(400, y, 145, 25).stroke();
      doc.font('Helvetica-Bold');
      doc.text('Sl. No', 55, y + 8, { width: 40 });
      doc.text('Date', 105, y + 8, { width: 90 });
      doc.text('Descriptions', 205, y + 8, { width: 190 });
      doc.text('No. of Employee covered', 405, y + 8, { width: 135 });
      y += 25;

      doc.font('Helvetica');
      reportData.workshopsDetails.forEach((workshop, index) => {
        doc.rect(50, y, 50, 25).stroke();
        doc.rect(100, y, 100, 25).stroke();
        doc.rect(200, y, 200, 25).stroke();
        doc.rect(400, y, 145, 25).stroke();
        doc.text((index + 1).toString(), 55, y + 8, { width: 40 });
        doc.text(workshop.date, 105, y + 8, { width: 90 });
        doc.text(workshop.description, 205, y + 8, { width: 190 });
        doc.text(workshop.employeesCovered.toString(), 405, y + 8, { width: 135, align: 'center' });
        y += 25;
      });

      doc.y = y + 10;
    } else {
      doc.fontSize(10).font('Helvetica');
      doc.text('No workshops conducted');
    }

    doc.addPage();
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text('Details of Internal Complaints Committee');
    doc.moveDown();

    doc.fontSize(10).font('Helvetica');
    y = doc.y;

    doc.rect(50, y, 150, 25).stroke();
    doc.rect(200, y, 120, 25).stroke();
    doc.rect(320, y, 120, 25).stroke();
    doc.rect(440, y, 105, 25).stroke();
    doc.font('Helvetica-Bold');
    doc.text('Name', 55, y + 8, { width: 140 });
    doc.text('Designation', 205, y + 8, { width: 110 });
    doc.text('Contact Details', 325, y + 8, { width: 110 });
    doc.text('Internal / External', 445, y + 8, { width: 95 });
    y += 25;

    doc.font('Helvetica');
    reportData.committeeMembers.forEach((member) => {
      doc.rect(50, y, 150, 25).stroke();
      doc.rect(200, y, 120, 25).stroke();
      doc.rect(320, y, 120, 25).stroke();
      doc.rect(440, y, 105, 25).stroke();
      doc.text(member.name, 55, y + 8, { width: 140 });
      doc.text(member.designation, 205, y + 8, { width: 110 });
      doc.text(member.contactDetails, 325, y + 8, { width: 110 });
      doc.text(member.memberType, 445, y + 8, { width: 95 });
      y += 25;
    });

    doc.y = y + 20;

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
