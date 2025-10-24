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

app.use("*", cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.get("/", (c) => {
  console.log('[Backend] Health check called');
  return c.json({ status: "ok", message: "API is running", timestamp: new Date().toISOString() });
});

app.use(
  "/api/trpc/*",
  trpcServer({
    router: appRouter,
    createContext,
  })
);

app.onError((err, c) => {
  console.error('[Backend] Error:', err);
  return c.json({ error: err.message }, 500);
});

export default app;