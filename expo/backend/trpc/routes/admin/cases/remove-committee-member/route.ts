import { protectedProcedure, publicProcedure } from '../../../../create-context';
import { z } from 'zod';
import { getMySQL } from '../../../../../db/mysql-client';

export const removeCommitteeMemberProcedure = protectedProcedure
  .input(
    z.object({
      complaintId: z.string(),
      userId: z.string(),
      reason: z.string().optional(),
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
      `SELECT id, name FROM users WHERE id = ?`,
      [input.userId]
    );

    if (!user) {
      throw new Error('User not found');
    }

    const currentMembers = inquiry.inquiry_committee_members ? 
      (typeof inquiry.inquiry_committee_members === 'string' ? 
        JSON.parse(inquiry.inquiry_committee_members) : inquiry.inquiry_committee_members) : [];

    if (!currentMembers.includes(input.userId)) {
      throw new Error('User is not a committee member');
    }

    const updatedMembers = currentMembers.filter((id: string) => id !== input.userId);

    await mysql.execute(
      `UPDATE inquiries SET inquiry_committee_members = ?, updated_at = NOW() WHERE id = ?`,
      [JSON.stringify(updatedMembers), inquiry.id]
    );

    await mysql.execute(
      `INSERT INTO complaint_timeline (id, complaint_id, event_type, description, performed_by_user_id)
       VALUES (UUID(), ?, 'committee_member_removed', ?, ?)`,
      [
        complaint.id,
        `${user.name} removed from committee${input.reason ? ': ' + input.reason : ''}`,
        input.userId
      ]
    );

    return {
      success: true,
      message: 'Committee member removed successfully',
    };
  });
