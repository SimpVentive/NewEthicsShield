import { publicProcedure } from "../../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const listVideosProcedure = publicProcedure
  .input(z.object({ trainingType: z.string().optional() }).optional())
  .query(async ({ input }) => {
    try {
      const mysql = getMySQL();
      let sql = `SELECT id, training_type, title, description, video_url, duration_minutes, thumbnail_url, created_at
                 FROM training_videos WHERE is_active = TRUE`;
      const params: any[] = [];
      if (input?.trainingType) {
        sql += ` AND training_type = ?`;
        params.push(input.trainingType);
      }
      sql += ` ORDER BY created_at DESC`;
      const videos = await mysql.query<{
        id: string;
        training_type: string;
        title: string;
        description: string | null;
        video_url: string;
        duration_minutes: number | null;
        thumbnail_url: string | null;
        created_at: string;
      }>(sql, params);

      console.log('[listVideos] Found', videos.length, 'videos');
      return {
        videos: videos.map((v) => ({
          id: v.id,
          trainingType: v.training_type,
          title: v.title,
          description: v.description,
          videoUrl: v.video_url,
          durationMinutes: v.duration_minutes,
          thumbnailUrl: v.thumbnail_url,
          createdAt: v.created_at,
        })),
      };
    } catch (error) {
      console.error('[listVideos] Error:', error);
      return { videos: [] };
    }
  });

export const createVideoProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.string(),
      title: z.string(),
      description: z.string().optional(),
      videoUrl: z.string(),
      durationMinutes: z.number().optional(),
    })
  )
  .mutation(async ({ input }) => {
    try {
      const mysql = getMySQL();
      const id = mysql.generateUUID();
      console.log('[createVideo] Creating video:', input.trainingType, input.title);
      await mysql.execute(
        `INSERT INTO training_videos (id, training_type, title, description, video_url, duration_minutes, is_active)
         VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
        [id, input.trainingType, input.title, input.description || null, input.videoUrl, input.durationMinutes || null]
      );
      console.log('[createVideo] Created video:', id);
      return { success: true, id, message: 'Video created successfully' };
    } catch (error) {
      console.error('[createVideo] Error:', error);
      throw new Error('Failed to create video');
    }
  });

export const deleteVideoProcedure = publicProcedure
  .input(z.object({ id: z.string() }))
  .mutation(async ({ input }) => {
    try {
      const mysql = getMySQL();
      console.log('[deleteVideo] Deleting video:', input.id);
      await mysql.execute(
        `UPDATE training_videos SET is_active = FALSE WHERE id = ?`,
        [input.id]
      );
      return { success: true, message: 'Video deleted successfully' };
    } catch (error) {
      console.error('[deleteVideo] Error:', error);
      throw new Error('Failed to delete video');
    }
  });
