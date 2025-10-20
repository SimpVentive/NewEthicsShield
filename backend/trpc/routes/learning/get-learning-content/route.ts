import { publicProcedure } from "../../../create-context";

export const getLearningContentProcedure = publicProcedure.query(async () => {
  return {
    videoUrl: "https://www.youtube.com/watch?v=rUKPU3XRYbU",
    title: "Ethics Training Video",
    description: "Complete ethics training course",
  };
});
