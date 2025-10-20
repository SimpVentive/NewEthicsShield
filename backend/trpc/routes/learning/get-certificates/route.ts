import { publicProcedure } from "../../../create-context";

export const getCertificatesProcedure = publicProcedure.query(async () => {
  return {
    certificates: [],
  };
});
