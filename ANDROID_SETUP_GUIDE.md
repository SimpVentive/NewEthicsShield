# Android Setup & Troubleshooting Guide

## Current Setup Status

Your backend is hosted at: **https://apitesting.ethicsshield.in/**

The `.env` file has been updated with the correct backend URL.

## Key Configuration

### Environment Variables (env file)
```bash
EXPO_PUBLIC_RORK_API_BASE_URL=https://apitesting.ethicsshield.in
```

**IMPORTANT:** The `EXPO_PUBLIC_` prefix is required for Expo to make the variable available in your React Native app. Without this prefix, the variable will NOT be accessible on Android/iOS.

## Why Android May Not Be Working

### 1. Environment Variables Not Being Loaded

**Problem:** Android builds cache environment variables. If you updated the `.env` file, the app may still be using the old URL.

**Solution:**
```bash
# Clear the cache and restart
rm -rf node_modules/.cache
rm -rf .expo
bun install

# Then restart the Expo development server
bun start --clear
```

### 2. Backend Server Configuration Issues

The error "JSON Parse error: Unexpected character: <" means the server is returning HTML instead of JSON. This typically happens when:

#### a) Backend Not Running
- Verify the backend is running at https://apitesting.ethicsshield.in/
- Test in browser: https://apitesting.ethicsshield.in/ should return JSON like:
  ```json
  {
    "status": "ok",
    "message": "Backend API is running",
    "timestamp": "..."
  }
  ```

#### b) .htaccess Configuration
Your backend has an `.htaccess` file that may be interfering with API routes. The current configuration should work, but verify it's properly configured on your server.

**Check this file on server:** `backend/.htaccess`
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Don't rewrite API routes
  RewriteCond %{REQUEST_URI} ^/api [NC]
  RewriteRule ^ - [L]

  # If the requested resource doesn't exist, serve index.html
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ index.html [L]
</IfModule>
```

#### c) CORS Configuration
The backend needs to allow requests from mobile apps. The current CORS config in `backend/hono.ts` allows all origins (`origin: "*"`), which should work for mobile.

If you're still having issues, ensure:
1. The backend server has CORS enabled
2. The server accepts requests from mobile app user agents
3. SSL certificate is valid (Android requires valid HTTPS)

### 3. SSL Certificate Issues on Android

Android requires valid SSL certificates. If your backend uses a self-signed certificate or has SSL issues:

**Check:**
1. Visit https://apitesting.ethicsshield.in/ in a browser
2. Check if the certificate is valid (no security warnings)
3. Android will reject invalid or self-signed certificates

**Note:** The URL `apitesting.ethicsshield.in` suggests this is a test server. Make sure:
- The SSL certificate is valid
- The domain is properly configured

### 4. Network Security Configuration (Android-specific)

Android 9+ requires HTTPS by default. If you need to use HTTP (NOT recommended), you need to configure network security.

## Testing Steps

### Step 1: Verify Backend is Running

Open a browser and visit:
```
https://apitesting.ethicsshield.in/
```

Expected response:
```json
{
  "status": "ok",
  "message": "Backend API is running",
  "timestamp": "2025-..."
}
```

If you see an error page (HTML), the backend is not deployed correctly.

### Step 2: Test tRPC Endpoint

Try accessing the tRPC endpoint:
```
https://apitesting.ethicsshield.in/api/trpc
```

This might return an error (tRPC requires proper requests), but it should NOT return HTML.

### Step 3: Use the Built-in Test Connection Page

1. Run the app on Android
2. Navigate to `/test-connection` route
3. Click "Run All Tests"
4. Review the test results

The test page will show you:
- ✓ Environment variables configuration
- ✓ Network connectivity
- ✓ Backend health check
- ✓ tRPC connection
- ✓ Database connection
- ✓ MySQL configuration

### Step 4: Check Console Logs

The app has extensive logging. Check the terminal where you're running `bun start` for detailed error messages:

```
[tRPC] Using configured API base URL: https://apitesting.ethicsshield.in
[tRPC] Full endpoint URL: https://apitesting.ethicsshield.in/api/trpc
```

## Common Issues and Fixes

### Issue 1: "JSON Parse error: Unexpected character: <"

**Cause:** Backend returning HTML instead of JSON

**Fixes:**
1. Verify backend is running at the correct URL
2. Check .htaccess configuration on server
3. Ensure API routes are not being rewritten to serve index.html
4. Check for Apache/nginx configuration issues

### Issue 2: "Failed to fetch" or "Network request failed"

**Cause:** Cannot reach backend server

**Fixes:**
1. Verify internet connection on Android device
2. Ensure the backend URL is accessible from the device/emulator
3. Check firewall settings
4. Verify SSL certificate is valid

### Issue 3: "Timeout after 60s"

**Cause:** Backend is too slow or not responding

**Fixes:**
1. Check backend server performance
2. Verify database connection on backend
3. Check backend logs for errors
4. Increase timeout in `lib/trpc.ts` if needed (currently 60s)

### Issue 4: Environment variable not being read

**Cause:** Environment not refreshed after updating `.env`

**Fixes:**
```bash
# Clear all caches
rm -rf node_modules/.cache
rm -rf .expo
rm -rf .expo-shared

# Reinstall dependencies
bun install

# Restart with cleared cache
bun start --clear
```

## Backend Deployment Checklist

For your backend at `https://apitesting.ethicsshield.in/`, ensure:

- [ ] Backend server is running (Node.js/Hono)
- [ ] Port 5016 (or configured port) is open and accessible
- [ ] Apache/Nginx is properly configured to proxy to Node.js
- [ ] SSL certificate is valid and not expired
- [ ] CORS is enabled (check `backend/hono.ts`)
- [ ] .htaccess is properly configured (check `backend/.htaccess`)
- [ ] Database connection is working (MySQL at localhost:3306)
- [ ] Environment variables are set on server:
  - MYSQL_HOST=localhost
  - MYSQL_PORT=3306
  - MYSQL_USER=root
  - MYSQL_PASSWORD=UniTol@2011
  - MYSQL_DATABASE=posh_compliance2
- [ ] API endpoint is accessible: https://apitesting.ethicsshield.in/api/trpc

## Production Deployment Notes

### Security Recommendations

1. **Change JWT Secret:** Update `JWT_SECRET` in production
2. **Restrict CORS:** Change `origin: "*"` to specific domains in production
3. **Secure Database:** Use strong password and enable SSL for MySQL
4. **Environment Variables:** Never commit `.env` file to git (already in .gitignore)

### Server Configuration

Your backend needs to be running continuously on the server. Consider using:
- **PM2:** Process manager for Node.js
- **Systemd:** Linux service manager
- **Docker:** Containerized deployment

Example PM2 setup:
```bash
pm2 start backend/hono.ts --name "ethics-shield-backend"
pm2 save
pm2 startup
```

## Need Help?

If you're still experiencing issues after following this guide:

1. Run the test connection page and share the results
2. Check the backend logs on your server
3. Share any error messages from the console
4. Verify the backend is accessible from a browser

## Quick Start Commands

```bash
# Update environment and restart
bun start --clear

# Test on Android device (with QR code)
bun start

# Test on web
bun start
# Then open http://localhost:8081 in browser
```

## File Locations

- Environment config: `./env`
- tRPC client: `./lib/trpc.ts`
- Backend server: `./backend/hono.ts`
- Auth modal: `./components/auth/EmployeeAuthModal.tsx`
- Test connection page: `./app/test-connection.tsx`
