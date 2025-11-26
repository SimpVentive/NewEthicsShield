import { z } from 'zod';
import { protectedProcedure } from '../../../create-context';
import { MySQLRepository } from '../../../../db/mysql-repository';

export const generateAnnualReportProcedure = protectedProcedure
  .input(
    z.object({
      year: z.number().min(2000).max(2100),
      organizationId: z.string().optional(),
    })
  )
  .query(async ({ input, ctx }) => {
    const repository = new MySQLRepository();

    const startDate = `${input.year}-01-01`;
    const endDate = `${input.year}-12-31`;

    const reportData = await repository.getAnnualReportData({
      startDate,
      endDate,
      organizationId: input.organizationId,
    });

    return {
      year: input.year,
      organizationName: reportData.organizationName,
      registeredOffice: reportData.registeredOffice,
      disclosure: {
        complaintsReceived: reportData.totalComplaints,
        complaintsDisposed: reportData.disposedComplaints,
        casesPending90Days: reportData.casesPending90Days,
        natureOfAction: reportData.natureOfAction,
        workshopsCount: reportData.workshopsCount,
      },
      complaintsDetails: reportData.complaintsDetails,
      workshopsDetails: reportData.workshopsDetails,
      committeeMembers: reportData.committeeMembers,
    };
  });
