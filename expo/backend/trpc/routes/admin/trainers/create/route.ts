import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

export const createTrainerProcedure = protectedProcedure
  .input(
    z.object({
      name: z.string().min(1, "Name is required"),
      email: z.string().email("Valid email is required"),
      phone: z.string().optional(),
      alternate_phone: z.string().optional(),
      gender: z.enum(['female', 'male', 'other']),
      date_of_birth: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      pincode: z.string().optional(),
      country: z.string().default('India'),
      organization_name: z.string().optional(),
      designation: z.string().optional(),
      qualification: z.string().optional(),
      certifications: z.array(z.string()).optional(),
      experience_years: z.number().default(0),
      total_trainings_conducted: z.number().default(0),
      total_cases_handled: z.number().default(0),
      specializations: z.array(z.string()).optional(),
      industries_served: z.array(z.string()).optional(),
      languages_known: z.array(z.string()).optional(),
      preferred_regions: z.array(z.string()).optional(),
      bio: z.string().optional(),
      linkedin_url: z.string().optional(),
      profile_photo_url: z.string().optional(),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Creating POSH trainer:', input.email);

    try {
      const mysql = getMySQL();

      const existingTrainer = await mysql.queryOne(
        'SELECT id FROM posh_trainers WHERE email = ?',
        [input.email]
      );

      if (existingTrainer) {
        throw new Error('Trainer with this email already exists');
      }

      const trainerId = mysql.generateUUID();

      await mysql.execute(
        `INSERT INTO posh_trainers (
          id, name, email, phone, alternate_phone, gender, date_of_birth,
          address, city, state, pincode, country,
          organization_name, designation, qualification, certifications,
          experience_years, total_trainings_conducted, total_cases_handled,
          specializations, industries_served, languages_known,
          preferred_regions, bio, linkedin_url, profile_photo_url,
          status, is_available, availability_status, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          trainerId,
          input.name,
          input.email,
          input.phone || null,
          input.alternate_phone || null,
          input.gender,
          input.date_of_birth || null,
          input.address || null,
          input.city || null,
          input.state || null,
          input.pincode || null,
          input.country,
          input.organization_name || null,
          input.designation || null,
          input.qualification || null,
          input.certifications ? JSON.stringify(input.certifications) : null,
          input.experience_years,
          input.total_trainings_conducted,
          input.total_cases_handled,
          input.specializations ? JSON.stringify(input.specializations) : null,
          input.industries_served ? JSON.stringify(input.industries_served) : null,
          input.languages_known ? JSON.stringify(input.languages_known) : null,
          input.preferred_regions ? JSON.stringify(input.preferred_regions) : null,
          input.bio || null,
          input.linkedin_url || null,
          input.profile_photo_url || null,
          'pending_verification',
          true,
          'available',
          ctx.user?.id || null,
        ]
      );

      console.log('[Admin] Trainer created successfully:', trainerId);

      return {
        success: true,
        trainerId,
        message: 'Trainer created successfully',
      };
    } catch (error) {
      console.error('[Admin] Error creating trainer:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to create trainer');
    }
  });

export const bulkUploadTrainersProcedure = protectedProcedure
  .input(
    z.object({
      trainers: z.array(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          gender: z.enum(['female', 'male', 'other']),
          date_of_birth: z.string().optional(),
          city: z.string().optional(),
          state: z.string().optional(),
          pincode: z.string().optional(),
          organization_name: z.string().optional(),
          designation: z.string().optional(),
          qualification: z.string().optional(),
          certifications: z.string().optional(),
          experience_years: z.number().optional(),
          total_trainings_conducted: z.number().optional(),
          total_cases_handled: z.number().optional(),
          specializations: z.string().optional(),
          industries_served: z.string().optional(),
          languages_known: z.string().optional(),
          bio: z.string().optional(),
          linkedin_url: z.string().optional(),
        })
      ),
    })
  )
  .mutation(async ({ input, ctx }) => {
    console.log('[Admin] Bulk uploading trainers, count:', input.trainers.length);

    try {
      const mysql = getMySQL();
      
      const results = {
        success: 0,
        failed: 0,
        errors: [] as { email: string; error: string }[],
      };

      for (const trainer of input.trainers) {
        try {
          const existingTrainer = await mysql.queryOne(
            'SELECT id FROM posh_trainers WHERE email = ?',
            [trainer.email]
          );

          if (existingTrainer) {
            results.failed++;
            results.errors.push({
              email: trainer.email,
              error: 'Email already exists',
            });
            continue;
          }

          const trainerId = mysql.generateUUID();

          const parseArrayField = (value: string | undefined): string[] => {
            if (!value) return [];
            return value.split(',').map(s => s.trim()).filter(Boolean);
          };

          await mysql.execute(
            `INSERT INTO posh_trainers (
              id, name, email, phone, gender, date_of_birth,
              city, state, pincode, country,
              organization_name, designation, qualification, certifications,
              experience_years, total_trainings_conducted, total_cases_handled,
              specializations, industries_served, languages_known,
              bio, linkedin_url, status, is_available, availability_status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              trainerId,
              trainer.name,
              trainer.email,
              trainer.phone || null,
              trainer.gender,
              trainer.date_of_birth || null,
              trainer.city || null,
              trainer.state || null,
              trainer.pincode || null,
              'India',
              trainer.organization_name || null,
              trainer.designation || null,
              trainer.qualification || null,
              trainer.certifications ? JSON.stringify(parseArrayField(trainer.certifications)) : null,
              trainer.experience_years || 0,
              trainer.total_trainings_conducted || 0,
              trainer.total_cases_handled || 0,
              trainer.specializations ? JSON.stringify(parseArrayField(trainer.specializations)) : null,
              trainer.industries_served ? JSON.stringify(parseArrayField(trainer.industries_served)) : null,
              trainer.languages_known ? JSON.stringify(parseArrayField(trainer.languages_known)) : null,
              trainer.bio || null,
              trainer.linkedin_url || null,
              'pending_verification',
              true,
              'available',
              ctx.user?.id || null,
            ]
          );

          results.success++;
        } catch (error) {
          results.failed++;
          results.errors.push({
            email: trainer.email,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      console.log('[Admin] Bulk upload completed:', results);

      return {
        success: true,
        results,
        message: `Successfully uploaded ${results.success} trainers. ${results.failed} failed.`,
      };
    } catch (error) {
      console.error('[Admin] Error in bulk upload:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to bulk upload trainers');
    }
  });
