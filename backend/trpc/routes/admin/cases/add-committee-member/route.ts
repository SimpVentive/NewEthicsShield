import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const addCommitteeMemberProcedure = protectedProcedure
  .input(
    z.object({
      complaintId: z.string(),
      userId: z.string(),
      memberType: z.enum(['presiding_officer', 'employee_member', 'external_member']),
      overrideCompliance: z.boolean().default(false),
    })
  )
  .mutation(async ({ input }) => {
    const mysql = getMySQL();

    const complaint = await mysql.queryOne<any>(
      `SELECT id, complaint_id FROM complaints WHERE id = ? OR complaint_id = ?`,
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
      throw new Error('Inquiry not found for this complaint');
    }

    const user = await mysql.queryOne<any>(
      `SELECT u.id, u.name, u.email, u.phone, u.department, u.designation, u.role,
              im.gender, im.is_senior_level, im.experience_years, im.member_type
       FROM users u
       LEFT JOIN icc_members im ON u.id = im.user_id
       WHERE u.id = ? AND u.is_active = TRUE`,
      [input.userId]
    );

    if (!user) {
      throw new Error('User not found or inactive');
    }

    const currentMembers = inquiry.inquiry_committee_members ? 
      (typeof inquiry.inquiry_committee_members === 'string' ? 
        JSON.parse(inquiry.inquiry_committee_members) : inquiry.inquiry_committee_members) : [];

    if (currentMembers.includes(input.userId)) {
      throw new Error('User is already a committee member');
    }

    const updatedMembers = [...currentMembers, input.userId];

    const allMembers = await mysql.query<any>(
      `SELECT u.id, u.name, im.gender, im.is_senior_level, im.member_type
       FROM users u
       LEFT JOIN icc_members im ON u.id = im.user_id
       WHERE u.id IN (${updatedMembers.map(() => '?').join(',')})`,
      updatedMembers
    );

    const validation = validatePOSHCompliance(allMembers);

    if (!validation.isCompliant && !input.overrideCompliance) {
      return {
        success: false,
        requiresOverride: true,
        validation,
        message: 'Committee does not meet POSH compliance requirements. Override required.',
      };
    }

    await mysql.execute(
      `UPDATE inquiries SET inquiry_committee_members = ?, updated_at = NOW() WHERE id = ?`,
      [JSON.stringify(updatedMembers), inquiry.id]
    );

    await mysql.execute(
      `INSERT INTO complaint_timeline (id, complaint_id, event_type, description, performed_by_user_id)
       VALUES (UUID(), ?, 'committee_member_added', ?, ?)`,
      [
        complaint.id,
        `${user.name} added as ${input.memberType.replace(/_/g, ' ')}${input.overrideCompliance ? ' (Compliance Override)' : ''}`,
        input.userId
      ]
    );

    if (input.overrideCompliance && !validation.isCompliant) {
      await mysql.execute(
        `INSERT INTO audit_logs (id, user_id, action_type, table_name, record_id, new_value, is_sensitive_data)
         VALUES (UUID(), ?, 'posh_compliance_override', 'inquiries', ?, ?, TRUE)`,
        [
          input.userId,
          inquiry.id,
          JSON.stringify({
            violations: validation.violations,
            member_added: user.name,
            timestamp: new Date().toISOString()
          })
        ]
      );
    }

    return {
      success: true,
      validation,
      message: 'Committee member added successfully',
      member: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        department: user.department,
        designation: user.designation,
        role: user.role,
        memberType: input.memberType,
        gender: user.gender,
        isSeniorLevel: user.is_senior_level,
      },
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
