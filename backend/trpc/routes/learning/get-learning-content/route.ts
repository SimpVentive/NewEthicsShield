import { publicProcedure } from "../../../create-context";
import { z } from "zod";
import { getMySQL } from "@/backend/db/mysql-client";

export const getLearningContentProcedure = publicProcedure
  .input(
    z.object({
      trainingType: z.enum(["posh", "safety"]).default("posh"),
    })
  )
  .query(async ({ input }) => {
    const mysql = getMySQL();

    const video = await mysql.queryOne<{
      id: string;
      title: string;
      description: string;
      video_url: string;
      duration_minutes: number;
      thumbnail_url: string;
    }>(
      `SELECT id, title, description, video_url, duration_minutes, thumbnail_url
       FROM training_videos
       WHERE training_type = ? AND is_active = TRUE
       LIMIT 1`,
      [input.trainingType]
    );

    if (!video) {
      return {
        videoUrl: "https://www.youtube.com/watch?v=rUKPU3XRYbU",
        title: "Training Video Not Available",
        description: "No video is currently available for this training type.",
      };
    }

    return {
      videoId: video.id,
      videoUrl: video.video_url,
      title: video.title,
      description: video.description || "",
      durationMinutes: video.duration_minutes,
      thumbnailUrl: video.thumbnail_url,
    };
  });
