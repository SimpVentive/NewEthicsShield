import { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { getMySQL } from "../db/mysql-client";
import { TRPCError } from "@trpc/server";

export const createContext = async (opts: FetchCreateContextFnOptions) => {
  const mysql = getMySQL();
  const authHeader = opts.req.headers.get("authorization");
  let user = null;

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.substring(7);

    console.log("[Context] Incoming token:", token.slice(0, 10) + "...");

    const tokenRecord = await mysql.queryOne<any>(
      `SELECT user_id FROM auth_tokens 
       WHERE token = ? AND expires_at > NOW()`,
      [token]
    );

    if (tokenRecord) {
      user = await mysql.queryOne<any>(
        `SELECT id, name, email, role, phone 
         FROM users 
         WHERE id = ? AND is_active = TRUE`,
        [tokenRecord.user_id]
      );
    }
  }

  return {
    req: opts.req,
    user,
    mysql: getMySQL(),
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

// Middleware: require logged-in user
export const userProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Not logged in" });
  }
  return next();
});

// Middleware: admin only
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin only" });
  }
  return next();
});
