import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const getAvailableCommitteeMembersProcedure = protectedProcedure
  .input(
    z.object({
      organizationId: z.string().optional(),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();

    const committeeMembers = await mysql.query<any>(
      `SELECT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.department,
        u.designation,
        u.role,
        im.member_type,
        im.gender,
        im.is_senior_level,
        im.experience_years,
        ic.committee_type
      FROM users u
      LEFT JOIN icc_members im ON u.id = im.user_id
      LEFT JOIN icc_committees ic ON im.icc_id = ic.id
      WHERE u.role IN ('icc_member', 'presiding_officer', 'legal', 'chro') 
        AND u.is_active = TRUE
        AND (ic.status = 'active' OR ic.status IS NULL)
      GROUP BY u.id
      ORDER BY u.name ASC`
    );

    const investigators = await mysql.query<any>(
      `SELECT 
        id,
        name,
        email,
        phone,
        department,
        designation,
        role
      FROM users
      WHERE role IN ('case_manager', 'legal', 'chro', 'admin')
        AND is_active = TRUE
      ORDER BY name ASC`
    );

    return {
      committeeMembers: committeeMembers.map((member: any) => ({
        id: member.id,
        name: member.name,
        email: member.email,
        phone: member.phone,
        department: member.department,
        designation: member.designation,
        role: member.role,
        memberType: member.member_type || 'employee_member',
        gender: member.gender,
        isSeniorLevel: member.is_senior_level || false,
        experienceYears: member.experience_years || 0,
        committeeType: member.committee_type,
      })),
      investigators: investigators.map((inv: any) => ({
        id: inv.id,
        name: inv.name,
        email: inv.email,
        phone: inv.phone,
        department: inv.department,
        designation: inv.designation,
        role: inv.role,
      })),
    };
  });
