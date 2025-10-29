import { Hono } from "hono";
import { trpcServer } from "@hono/trpc-server";
import { cors } from "hono/cors";
import { appRouter } from "./trpc/app-router";
import { createContext } from "./trpc/create-context";
import { initializeDatabase } from "./db/client";

const app = new Hono();

console.log('='.repeat(60));
console.log('[Backend] Starting backend server...');
console.log('[Backend] Environment:', process.env.NODE_ENV || 'development');
console.log('[Backend] Timestamp:', new Date().toISOString());
console.log('='.repeat(60));

let databaseStatus = 'initializing';
let databaseError: string | null = null;
let databaseInitPromise: Promise<void> | null = null;

databaseInitPromise = initializeDatabase()
  .then(() => {
    console.log('[Backend] ✓ MySQL database initialized successfully');
    databaseStatus = 'connected';
  })
  .catch((error) => {
    console.error('[Backend] ❌ Failed to initialize MySQL database:', error);
    console.error('[Backend] Error details:', error.message);
    console.warn('[Backend] ⚠️  Backend will continue to run in demo mode');
    console.warn('[Backend] Database operations will use mock data');
    console.warn('[Backend] Check your MySQL configuration:');
    console.warn('[Backend]   MYSQL_HOST:', process.env.MYSQL_HOST || 'NOT SET');
    console.warn('[Backend]   MYSQL_USER:', process.env.MYSQL_USER || 'NOT SET');
    console.warn('[Backend]   MYSQL_DATABASE:', process.env.MYSQL_DATABASE || 'NOT SET');
    console.warn('[Backend]   MYSQL_PORT:', process.env.MYSQL_PORT || 'NOT SET');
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
  console.log('[Backend] Database status:', databaseStatus);
  console.log('[Backend] Request headers:', c.req.header());
  console.log('[Backend] Request URL:', c.req.url);
  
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
      mysqlHost: process.env.MYSQL_HOST || 'NOT SET',
      hasRorkApiUrl: !!process.env.EXPO_PUBLIC_RORK_API_BASE_URL,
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
      dbTest: "/api/db-test",
    },
    timestamp: new Date().toISOString()
  });
});

app.get("/api/db-test", async (c) => {
  console.log('[Backend] Database connection test called');
  
  try {
    const { getMySQL } = await import('./db/mysql-client');
    const mysql = getMySQL();
    
    const isHealthy = await mysql.healthCheck();
    
    if (!isHealthy) {
      return c.json({
        status: "error",
        message: "Database health check failed",
        timestamp: new Date().toISOString(),
      }, 500);
    }
    
    const testQuery = await mysql.query('SELECT 1 as test');
    
    const stats = await mysql.getPoolStats();
    
    return c.json({
      status: "ok",
      message: "Database connection successful",
      database: {
        connected: true,
        host: process.env.MYSQL_HOST || 'not set',
        database: process.env.MYSQL_DATABASE || 'not set',
        testQuery: testQuery,
        poolStats: stats,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[Backend] Database test error:', error);
    return c.json({
      status: "error",
      message: "Database connection failed",
      error: error.message || String(error),
      timestamp: new Date().toISOString(),
    }, 500);
  }
});

app.use(
  "/api/trpc/*",
  async (c, next) => {
    console.log('[Backend] tRPC request received:', c.req.url);
    console.log('[Backend] Method:', c.req.method);
    console.log('[Backend] Headers:', JSON.stringify(c.req.header()));
    await next();
  },
  trpcServer({
    endpoint: "/api/trpc",
    router: appRouter,
    createContext,
    onError: ({ error, path, type }) => {
      console.error('[Backend] tRPC Error:');
      console.error('[Backend]   Path:', path);
      console.error('[Backend]   Type:', type);
      console.error('[Backend]   Error:', error.message);
      console.error('[Backend]   Stack:', error.stack);
    },
  })
);

app.onError((err, c) => {
  console.error('[Backend] Global Error:', err);
  console.error('[Backend] Error message:', err.message);
  console.error('[Backend] Error stack:', err.stack);
  console.error('[Backend] Request URL:', c.req.url);
  console.error('[Backend] Request method:', c.req.method);
  return c.json({ 
    error: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    timestamp: new Date().toISOString(),
  }, 500);
});

console.log('[Backend] ✓ Backend server initialized');
console.log('[Backend] Available routes:');
console.log('[Backend]   GET  /');
console.log('[Backend]   GET  /api');
console.log('[Backend]   GET  /api/db-test');
console.log('[Backend]   POST /api/trpc/*');
console.log('='.repeat(60));

export default app;