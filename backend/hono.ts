import { Hono } from "hono";
import { trpcServer } from "@hono/trpc-server";
import { cors } from "hono/cors";
import { appRouter } from "./trpc/app-router";
import { createContext } from "./trpc/create-context";
import { initializeDatabase } from "./db/client";

const app = new Hono();

let databaseStatus = 'initializing';
let databaseError: string | null = null;

initializeDatabase().then(() => {
  console.log('[Backend] ✓ MySQL database initialized successfully');
  databaseStatus = 'connected';
}).catch((error) => {
  console.error('[Backend] ❌ Failed to initialize MySQL database:', error);
  console.error('[Backend] Error details:', error.message);
  console.warn('[Backend] ⚠️  Backend will continue to run, but database operations will fail');
  console.warn('[Backend] Check your MySQL configuration and ensure the database server is running');
  databaseStatus = 'error';
  databaseError = error.message || String(error);
});

app.use("*", cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.get("/", (c) => {
  console.log('[Backend] Health check called');
  return c.json({ 
    status: "ok", 
    message: "Backend API is running", 
    timestamp: new Date().toISOString(),
    database: {
      status: databaseStatus,
      error: databaseError,
    },
    environment: {
      nodeEnv: process.env.NODE_ENV || 'development',
      hasMySQLConfig: !!(process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DATABASE),
    }
  });
});

app.get("/api", (c) => {
  console.log('[Backend] API endpoint called');
  return c.json({ 
    status: "ok", 
    message: "Backend API is accessible",
    endpoints: {
      health: "/",
      trpc: "/api/trpc/*",
    },
    timestamp: new Date().toISOString()
  });
});

app.use(
  "/api/trpc/*",
  trpcServer({
    endpoint: "/api/trpc",
    router: appRouter,
    createContext,
  })
);

app.onError((err, c) => {
  console.error('[Backend] Error:', err);
  return c.json({ error: err.message }, 500);
});

export default app;