import { userProcedure } from "../../../create-context";

export const validateSessionProcedure = userProcedure.query(({ ctx }) => ({
  user: ctx.user,
}));
