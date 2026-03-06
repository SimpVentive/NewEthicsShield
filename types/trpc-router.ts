import { initTRPC } from "@trpc/server";
import superjson from "superjson";

const t = initTRPC.create({ transformer: superjson });
const _emptyRouter = t.router({});
export type AppRouter = typeof _emptyRouter;
