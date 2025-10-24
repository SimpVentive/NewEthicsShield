import { Hono } from "hono";
import { trpcServer } from "@hono/trpc-server";
import { cors } from "hono/cors";
import { appRouter } from "./trpc/app-router";
import { createContext } from "./trpc/create-context";
import { initializeDatabase } from "./db/client";

const app = new Hono();

initializeDatabase().then(() => {
  console.log('[Backend] MySQL database initialized');
}).catch((error) => {
  console.error('[Backend] Failed to initialize MySQL database:', error);
  console.warn('[Backend] Backend will continue to run, but database operations will fail');
});

app.use("*", cors());

app.use(
  "/trpc/*",
  trpcServer({
    endpoint: "/api/trpc",
    router: appRouter,
    createContext,
  })
);

app.get("/", (c) => {
  return c.json({ status: "ok", message: "API is running" });
});

export default app;