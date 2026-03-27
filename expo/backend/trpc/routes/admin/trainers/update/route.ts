import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const updateTrainerProcedure = protectedProcedure
  .input(
    z.object({
      id: z.string().uuid(),
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      alternate_phone: z.string().optional(),
      gender: z.enum(['female', 'male', 'other']).optional(),
      date_of_birth: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      pincode: z.string().optional(),
      organization_name: z.string().optional(),
      designation: z.string().optional(),
      qualification: z.string().optional(),
      certifications: z.array(z.string()).optional(),
      experience_years: z.number().optional(),
      total_trainings_conducted: z.number().optional(),
      total_cases_handled: z.number().optional(),
      specializations: z.array(z.string()).optional(),
      industries_served: z.array(z.string()).optional(),
      languages_known: z.array(z.string()).optional(),
      preferred_regions: z.array(z.string()).optional(),
      is_available: z.boolean().optional(),
      availability_status: z.enum(['available', 'busy', 'on_leave', 'inactive']).optional(),
      bio: z.string().optional(),
      linkedin_url: z.string().optional(),
      profile_photo_url: z.string().optional(),
      status: z.enum(['active', 'inactive', 'suspended', 'pending_verification']).optional(),
      background_verified: z.boolean().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Updating trainer:', input.id);

    try {
      const mysql = getMySQL();

      const existingTrainer = await mysql.queryOne(
        'SELECT id FROM posh_trainers WHERE id = ?',
        [input.id]
      );

      if (!existingTrainer) {
        throw new Error('Trainer not found');
      }

      const updateFields: string[] = [];
      const updateParams: unknown[] = [];

      const { id, ...updateData } = input;

      Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
          const dbKey = key;
          if (Array.isArray(value)) {
            updateFields.push(`${dbKey} = ?`);
            updateParams.push(JSON.stringify(value));
          } else {
            updateFields.push(`${dbKey} = ?`);
            updateParams.push(value);
          }
        }
      });

      if (input.background_verified && !existingTrainer.verification_date) {
        updateFields.push('verification_date = ?');
        updateParams.push(new Date().toISOString().split('T')[0]);
        updateFields.push('verified_by = ?');
        updateParams.push(ctx.user?.id || null);
      }

      if (updateFields.length > 0) {
        updateParams.push(input.id);
        await mysql.execute(
          `UPDATE posh_trainers SET ${updateFields.join(', ')} WHERE id = ?`,
          updateParams
        );
      }

      console.log('[Admin] Trainer updated successfully:', input.id);

      return {
        success: true,
        message: 'Trainer updated successfully',
      };
    } catch (error) {
      console.error('[Admin] Error updating trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to update trainer');
    }
  });

export const deleteTrainerProcedure = protectedProcedure
  .input(
    z.object({
      id: z.string().uuid(),
    })
  )
  .mutation(async ({ input }) => {
    console.log('[Admin] Deleting trainer:', input.id);

    try {
      const mysql = getMySQL();

      const existingTrainer = await mysql.queryOne(
        'SELECT id FROM posh_trainers WHERE id = ?',
        [input.id]
      );

      if (!existingTrainer) {
        throw new Error('Trainer not found');
      }

      await mysql.execute(
        'DELETE FROM posh_trainers WHERE id = ?',
        [input.id]
      );

      console.log('[Admin] Trainer deleted successfully:', input.id);

      return {
        success: true,
        message: 'Trainer deleted successfully',
      };
    } catch (error) {
      console.error('[Admin] Error deleting trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to delete trainer');
    }
  });

export const getTrainerProcedure = protectedProcedure
  .input(
    z.object({
      id: z.string().uuid(),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Getting trainer details:', input.id);

    try {
      const mysql = getMySQL();

      const trainer = await mysql.queryOne(
        `SELECT * FROM posh_trainers WHERE id = ?`,
        [input.id]
      );

      if (!trainer) {
        throw new Error('Trainer not found');
      }

      const formattedTrainer = {
        ...trainer,
        certifications: trainer.certifications ? JSON.parse(trainer.certifications as string) : [],
        specializations: trainer.specializations ? JSON.parse(trainer.specializations as string) : [],
        industries_served: trainer.industries_served ? JSON.parse(trainer.industries_served as string) : [],
        languages_known: trainer.languages_known ? JSON.parse(trainer.languages_known as string) : [],
        preferred_regions: trainer.preferred_regions ? JSON.parse(trainer.preferred_regions as string) : [],
      };

      return {
        success: true,
        trainer: formattedTrainer,
      };
    } catch (error) {
      console.error('[Admin] Error getting trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to get trainer');
    }
  });
