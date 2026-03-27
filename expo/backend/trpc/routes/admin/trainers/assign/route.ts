import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const assignTrainerToCommitteeProcedure = protectedProcedure
  .input(
    z.object({
      trainerId: z.string().uuid(),
      iccId: z.string().uuid(),
      organizationId: z.string().uuid(),
      role: z.enum(['external_member', 'trainer', 'consultant', 'advisor']),
      assignmentDate: z.string(),
      endDate: z.string().optional(),
      notes: z.string().optional(),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Assigning trainer to committee:', input);

    try {
      const mysql = getMySQL();

      const trainer = await mysql.queryOne(
        'SELECT id, name, is_available, status FROM posh_trainers WHERE id = ?',
        [input.trainerId]
      );

      if (!trainer) {
        throw new Error('Trainer not found');
      }

      if (trainer.status !== 'active') {
        throw new Error('Trainer is not active');
      }

      const existingAssignment = await mysql.queryOne(
        `SELECT id FROM trainer_committee_assignments 
         WHERE trainer_id = ? AND icc_id = ? AND status = 'active'`,
        [input.trainerId, input.iccId]
      );

      if (existingAssignment) {
        throw new Error('Trainer is already assigned to this committee');
      }

      const assignmentId = mysql.generateUUID();

      await mysql.execute(
        `INSERT INTO trainer_committee_assignments (
          id, trainer_id, icc_id, organization_id, role,
          assignment_date, end_date, notes, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          assignmentId,
          input.trainerId,
          input.iccId,
          input.organizationId,
          input.role,
          input.assignmentDate,
          input.endDate || null,
          input.notes || null,
          'active',
        ]
      );

      await mysql.execute(
        `UPDATE posh_trainers SET availability_status = 'busy' WHERE id = ?`,
        [input.trainerId]
      );

      console.log('[Admin] Trainer assigned successfully:', assignmentId);

      return {
        success: true,
        assignmentId,
        message: 'Trainer assigned to committee successfully',
      };
    } catch (error) {
      console.error('[Admin] Error assigning trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to assign trainer');
    }
  });

export const removeTrainerFromCommitteeProcedure = protectedProcedure
  .input(
    z.object({
      assignmentId: z.string().uuid(),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Removing trainer from committee:', input.assignmentId);

    try {
      const mysql = getMySQL();

      const assignment = await mysql.queryOne(
        'SELECT trainer_id FROM trainer_committee_assignments WHERE id = ?',
        [input.assignmentId]
      );

      if (!assignment) {
        throw new Error('Assignment not found');
      }

      await mysql.execute(
        `UPDATE trainer_committee_assignments SET status = 'terminated' WHERE id = ?`,
        [input.assignmentId]
      );

      const otherActiveAssignments = await mysql.queryOne(
        `SELECT id FROM trainer_committee_assignments 
         WHERE trainer_id = ? AND status = 'active' AND id != ?`,
        [assignment.trainer_id, input.assignmentId]
      );

      if (!otherActiveAssignments) {
        await mysql.execute(
          `UPDATE posh_trainers SET availability_status = 'available' WHERE id = ?`,
          [assignment.trainer_id]
        );
      }

      console.log('[Admin] Trainer removed from committee successfully');

      return {
        success: true,
        message: 'Trainer removed from committee successfully',
      };
    } catch (error) {
      console.error('[Admin] Error removing trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to remove trainer');
    }
  });

export const getTrainerAssignmentsProcedure = protectedProcedure
  .input(
    z.object({
      trainerId: z.string().uuid().optional(),
      iccId: z.string().uuid().optional(),
      organizationId: z.string().uuid().optional(),
      status: z.enum(['active', 'completed', 'terminated']).optional(),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Getting trainer assignments:', input);

    try {
      const mysql = getMySQL();

      let whereConditions: string[] = [];
      let params: unknown[] = [];

      if (input.trainerId) {
        whereConditions.push('tca.trainer_id = ?');
        params.push(input.trainerId);
      }

      if (input.iccId) {
        whereConditions.push('tca.icc_id = ?');
        params.push(input.iccId);
      }

      if (input.organizationId) {
        whereConditions.push('tca.organization_id = ?');
        params.push(input.organizationId);
      }

      if (input.status) {
        whereConditions.push('tca.status = ?');
        params.push(input.status);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      const assignments = await mysql.query(
        `SELECT 
          tca.*,
          pt.name as trainer_name,
          pt.email as trainer_email,
          pt.phone as trainer_phone,
          pt.gender as trainer_gender,
          pt.experience_years as trainer_experience,
          ic.location_name as committee_location,
          ic.committee_type,
          o.name as organization_name
        FROM trainer_committee_assignments tca
        LEFT JOIN posh_trainers pt ON tca.trainer_id = pt.id
        LEFT JOIN icc_committees ic ON tca.icc_id = ic.id
        LEFT JOIN organizations o ON tca.organization_id = o.id
        ${whereClause}
        ORDER BY tca.assignment_date DESC`,
        params
      );

      return {
        success: true,
        assignments,
      };
    } catch (error) {
      console.error('[Admin] Error getting assignments:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get assignments');
    }
  });
