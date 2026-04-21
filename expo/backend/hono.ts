import { Hono } from "hono";
import { s3Client } from "./s3";
import { trpcServer } from "@hono/trpc-server";
import { cors } from "hono/cors";
import { appRouter } from "./trpc/app-router";
import { createContext } from "./trpc/create-context";
import { initializeDatabase } from "./db/client";


import fs from "fs";
import mime from "mime";
import path from "path";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const app = new Hono();
app.use(
  "*",
  cors({
    origin: "*", // Update this later to production URL
    allowHeaders: [
      "Content-Type",
      "Authorization",
      "Cache-Control",
      "X-Requested-With",
    ],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: false // change to true only if using cookies/tokens
  })
);
// Enable CORS for all routes
app.use("*", cors());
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

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  // 🔥 ADD BOTH OF THESE
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

app.post('/api/s3-presign', async (c) => {
  const { fileName, fileType } = await c.req.json();

  if (!fileName || !fileType) {
    return c.json({ error: 'fileName and fileType required' }, 400);
  }

  const key = `complaints/${Date.now()}-${fileName}`;
  
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME!,
    Key: key,
    ContentType: fileType,
    // 🔥 ADD THIS LINE
    ChecksumAlgorithm: undefined,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });

  return c.json({
    uploadUrl,
    fileUrl: `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
  });
});

app.post("/upload-evidence", async (c) => {
  try {
    // Parse complaint from request body
    const complaint = await c.req.json();
    const evidenceFile = complaint.evidence[0]; // Assuming single file
    const localPath = evidenceFile.uri.replace("file://", "");

    // Read file from local path
    const fileBuffer = fs.readFileSync(localPath);
    const fileMime = mime.getType(localPath) || "application/octet-stream";

    // Upload to S3
    const bucketName = process.env.AWS_BUCKET_NAME!;
    const s3Key = `evidence/${Date.now()}_${path.basename(localPath)}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: s3Key,
        Body: fileBuffer,
        ContentType: fileMime,
      })
    );

    // Get public file URL (if bucket is public)
    const fileUrl = `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;

    return c.json({ success: true, fileUrl });
  } catch (err) {
    console.error("Upload Error:", err);
    return c.json({ success: false, error: err instanceof Error ? err.message : 'Upload failed' }, 500);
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