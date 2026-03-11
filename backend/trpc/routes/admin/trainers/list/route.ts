import { protectedProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "../../../../../db/mysql-client";

const listTrainersSchema = z.object({
  search: z.string().optional(),
  gender: z.enum(['female', 'male', 'other']).optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  minExperience: z.number().optional(),
  maxExperience: z.number().optional(),
  minRating: z.number().optional(),
  isAvailable: z.boolean().optional(),
  specializations: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  status: z.enum(['active', 'inactive', 'suspended', 'pending_verification']).optional(),
  page: z.number().default(1),
  limit: z.number().default(20),
});

type ListTrainersInput = z.infer<typeof listTrainersSchema>;

export const listTrainersProcedure = protectedProcedure
  .input(listTrainersSchema.optional())
  .query(async ({ input }) => {
    console.log('[Admin] Listing POSH trainers with filters:', input);

    try {
      const mysql = getMySQL();
      const filters: Partial<ListTrainersInput> = input || {};
      const page = filters.page ?? 1;
      const limit = filters.limit ?? 20;
      const offset = (page - 1) * limit;

      const whereConditions: string[] = [];
      const params: unknown[] = [];

      // ---------------------------
      // SAFE JSON PARSER
      // ---------------------------
      function safeJSON(value: unknown, fallback: any = []) {
        try {
          if (!value) return fallback;

          if (typeof value === "string") {
            try {
              return JSON.parse(value);
            } catch {
              // convert non-JSON "ABCD" → ["ABCD"]
              return [value];
            }
          }
          return value;
        } catch {
          return fallback;
        }
      }

      // ---------------------------
      // APPLY FILTERS
      // ---------------------------

      if (filters.search) {
        whereConditions.push(
          '(name LIKE ? OR email LIKE ? OR organization_name LIKE ? OR city LIKE ? OR state LIKE ?)'
        );
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
      }

      if (filters.gender) {
        whereConditions.push('gender = ?');
        params.push(filters.gender);
      }

      if (filters.state) {
        whereConditions.push('state = ?');
        params.push(filters.state);
      }

      if (filters.city) {
        whereConditions.push('city = ?');
        params.push(filters.city);
      }

      if (filters.minExperience !== undefined) {
        whereConditions.push('experience_years >= ?');
        params.push(filters.minExperience);
      }

      if (filters.maxExperience !== undefined) {
        whereConditions.push('experience_years <= ?');
        params.push(filters.maxExperience);
      }

      if (filters.minRating !== undefined) {
        whereConditions.push('average_rating >= ?');
        params.push(filters.minRating);
      }

      if (filters.isAvailable !== undefined) {
        whereConditions.push('is_available = ?');
        params.push(filters.isAvailable);
      }

      if (filters.status) {
        whereConditions.push('status = ?');
        params.push(filters.status);
      }

      if (filters.specializations?.length) {
        const specConditions = filters.specializations
          .map(() => 'JSON_CONTAINS(specializations, ?)')
          .join(' OR ');

        whereConditions.push(`(${specConditions})`);

        filters.specializations.forEach((spec: string) =>
          params.push(JSON.stringify(spec))
        );
      }

      if (filters.languages?.length) {
        const langConditions = filters.languages
          .map(() => 'JSON_CONTAINS(languages_known, ?)')
          .join(' OR ');

        whereConditions.push(`(${langConditions})`);

        filters.languages.forEach((lang: string) =>
          params.push(JSON.stringify(lang))
        );
      }

      const whereClause =
        whereConditions.length > 0
          ? `WHERE ${whereConditions.join(' AND ')}`
          : '';

      // ---------------------------
      // COUNT QUERY
      // ---------------------------
      const countResult = await mysql.queryOne<{ total: number }>(
        `SELECT COUNT(*) AS total FROM posh_trainers ${whereClause}`,
        params
      );

      // ---------------------------
      // MAIN QUERY
      // ---------------------------
      const trainers = await mysql.query(
        `SELECT 
          id, name, email, phone, gender, date_of_birth,
          city, state, pincode, country,
          organization_name, designation, qualification,
          certifications, experience_years, total_trainings_conducted,
          total_cases_handled, specializations, industries_served,
          languages_known, is_available, availability_status,
          preferred_regions, average_rating, total_reviews,
          background_verified, profile_photo_url, bio,
          linkedin_url, status, created_at, updated_at
        FROM posh_trainers
        ${whereClause}
        ORDER BY average_rating DESC, experience_years DESC
        LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      // ---------------------------
      // SAFE JSON FORMATTER
      // ---------------------------
      const formattedTrainers = trainers.map(
        (trainer: Record<string, unknown>) => ({
          ...trainer,
          certifications: safeJSON(trainer.certifications),
          specializations: safeJSON(trainer.specializations),
          industries_served: safeJSON(trainer.industries_served),
          languages_known: safeJSON(trainer.languages_known),
          preferred_regions: safeJSON(trainer.preferred_regions),
        })
      );

      return {
        success: true,
        trainers: formattedTrainers,
        pagination: {
          total: countResult?.total || 0,
          page,
          limit,
          totalPages: Math.ceil((countResult?.total || 0) / limit),
        },
      };
    } catch (error) {
      console.error('[Admin] Error listing trainers:', error);
      throw new Error(
        error instanceof Error ? error.message : 'Failed to list trainers'
      );
    }
  });

      const safeParseJSON = <T = unknown,>(val: unknown, fallback: T): T => {
        if (!val) return fallback;
        try {
          const parsed = JSON.parse(val as string);
          return parsed ?? fallback;
        } catch {
          return fallback;
        }
      };
export const searchTrainersForCommitteeProcedure = protectedProcedure
  .input(
    z.object({
      search: z.string().optional(),
      gender: z.enum(['female', 'male', 'other']).optional(),
      state: z.string().optional(),
      city: z.string().optional(),
      minExperience: z.number().optional(),
      minRating: z.number().optional(),
      limit: z.number().default(10),
    })
  )
  .query(async ({ input }) => {
    console.log('[Admin] Searching trainers for committee:', input);

    try {
      const mysql = getMySQL();
      
      let whereConditions: string[] = ['is_available = TRUE', "status = 'active'"];
      let params: unknown[] = [];

      if (input.search) {
        whereConditions.push('(name LIKE ? OR email LIKE ? OR organization_name LIKE ?)');
        const searchTerm = `%${input.search}%`;
        params.push(searchTerm, searchTerm, searchTerm);
      }

      if (input.gender) {
        whereConditions.push('gender = ?');
        params.push(input.gender);
      }

      if (input.state) {
        whereConditions.push('state LIKE ?');
        params.push(`%${input.state}%`);
      }

      if (input.city) {
        whereConditions.push('city LIKE ?');
        params.push(`%${input.city}%`);
      }

      if (input.minExperience !== undefined) {
        whereConditions.push('experience_years >= ?');
        params.push(input.minExperience);
      }

      if (input.minRating !== undefined) {
        whereConditions.push('average_rating >= ?');
        params.push(input.minRating);
      }

      const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

      const trainers = await mysql.query(
        `SELECT 
          id, name, email, phone, gender,
          city, state, organization_name, designation,
          experience_years, total_trainings_conducted,
          total_cases_handled, specializations,
          languages_known, average_rating, total_reviews,
          background_verified, profile_photo_url, bio
        FROM posh_trainers 
        ${whereClause}
        ORDER BY average_rating DESC, experience_years DESC
        LIMIT ?`,
        [...params, input.limit]
      );
      const formattedTrainers = trainers.map((trainer: Record<string, unknown>) => ({
        ...trainer,
        specializations: safeParseJSON(trainer.specializations, []),
        languages_known: safeParseJSON(trainer.languages_known, []),
      }));

      return {
        success: true,
        trainers: formattedTrainers,
      };
    } catch (error) {
      console.error('[Admin] Error searching trainers:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to search trainers');
    }
  });
