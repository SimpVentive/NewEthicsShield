import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const validateCommitteeProcedure = protectedProcedure
  .input(
    z.object({
      complaintId: z.string(),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      `SELECT id FROM complaints WHERE id = ? OR complaint_id = ?`,
      [input.complaintId, input.complaintId]
    );

    if (!complaint) {
      throw new Error('Complaint not found');
    }

    const inquiry = await mysql.queryOne<any>(
      `SELECT id, inquiry_committee_members FROM inquiries WHERE complaint_id = ?`,
      [complaint.id]
    );

    if (!inquiry) {
      return {
        isCompliant: false,
        violations: ['No inquiry committee assigned'],
        stats: {
          totalMembers: 0,
          femaleMembers: 0,
          presidingOfficers: 0,
          externalMembers: 0,
          seniorFemalePresidingOfficers: 0,
        },
        poshRules: getPOSHRules(),
      };
    }

    const memberIds = inquiry.inquiry_committee_members ? 
      (typeof inquiry.inquiry_committee_members === 'string' ? 
        JSON.parse(inquiry.inquiry_committee_members) : inquiry.inquiry_committee_members) : [];

    if (memberIds.length === 0) {
      return {
        isCompliant: false,
        violations: ['No committee members assigned'],
        stats: {
          totalMembers: 0,
          femaleMembers: 0,
          presidingOfficers: 0,
          externalMembers: 0,
          seniorFemalePresidingOfficers: 0,
        },
        poshRules: getPOSHRules(),
      };
    }

    const members = await mysql.query<any>(
      `SELECT u.id, u.name, im.gender, im.is_senior_level, im.member_type
       FROM users u
       LEFT JOIN icc_members im ON u.id = im.user_id
       WHERE u.id IN (${memberIds.map(() => '?').join(',')})`,
      memberIds
    );

    const validation = validatePOSHCompliance(members);

    return {
      ...validation,
      poshRules: getPOSHRules(),
    };
  });

function validatePOSHCompliance(members: any[]): {
  isCompliant: boolean;
  violations: string[];
  stats: {
    totalMembers: number;
    femaleMembers: number;
    presidingOfficers: number;
    externalMembers: number;
    seniorFemalePresidingOfficers: number;
  };
} {
  const stats = {
    totalMembers: members.length,
    femaleMembers: members.filter(m => m.gender === 'female').length,
    presidingOfficers: members.filter(m => m.member_type === 'presiding_officer').length,
    externalMembers: members.filter(m => m.member_type === 'external_member').length,
    seniorFemalePresidingOfficers: members.filter(
      m => m.member_type === 'presiding_officer' && m.gender === 'female' && m.is_senior_level
    ).length,
  };

  const violations: string[] = [];

  if (stats.totalMembers < 4) {
    violations.push('Committee must have at least 4 members');
  }

  if (stats.femaleMembers < Math.ceil(stats.totalMembers / 2)) {
    violations.push('At least 50% of committee members must be women');
  }

  if (stats.presidingOfficers !== 1) {
    violations.push('Committee must have exactly one presiding officer');
  }

  if (stats.seniorFemalePresidingOfficers === 0 && stats.presidingOfficers > 0) {
    violations.push('Presiding officer must be a senior-level woman');
  }

  if (stats.externalMembers === 0) {
    violations.push('Committee should have at least one external member from NGO');
  }

  return {
    isCompliant: violations.length === 0,
    violations,
    stats,
  };
}

function getPOSHRules(): { rule: string; required: boolean }[] {
  return [
    { rule: 'Minimum 4 committee members', required: true },
    { rule: 'At least 50% women members', required: true },
    { rule: 'Exactly one presiding officer', required: true },
    { rule: 'Presiding officer must be a senior-level woman', required: true },
    { rule: 'At least one external member from NGO', required: false },
  ];
}
