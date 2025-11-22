import { createTRPCReact } from "@trpc/react-query";
import { httpLink } from "@trpc/client";
import type { AppRouter } from "@/backend/trpc/app-router";
import superjson from "superjson";

export const trpc = createTRPCReact<AppRouter>();

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_RORK_API_BASE_URL) {
    const url = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
    console.log('[tRPC] ✓ Using configured API base URL:', url);
    return url;
  }

  if (typeof window !== 'undefined' && window.location) {
    const origin = window.location.origin;
    console.log('[tRPC] ⚠️  EXPO_PUBLIC_RORK_API_BASE_URL not set in .env');
    console.log('[tRPC] → Using window.location.origin:', origin);
    console.log('[tRPC] → Backend should be accessible at:', `${origin}/api/trpc`);
    console.log('[tRPC] ℹ️  This is normal for Rork platform (backend runs on same origin)');
    return origin;
  }

  const projectId = 'ay1uzrz7f89kt6s6wluod';
  const fallbackUrl = `https://${projectId}.rork.app`;
  console.log('[tRPC] ⚠️  Not in browser context, using fallback Rork URL:', fallbackUrl);
  console.log('[tRPC] ℹ️  For mobile/native, set EXPO_PUBLIC_RORK_API_BASE_URL in .env');
  return fallbackUrl;
};

export const baseUrl = getBaseUrl();
const trpcUrl = `${baseUrl}/api/trpc`;

console.log('[tRPC] Initializing tRPC client');
console.log('[tRPC] Full endpoint URL:', trpcUrl);

export const trpcClient = trpc.createClient({
  links: [
    httpLink({
      url: trpcUrl,
      transformer: superjson,
      headers: () => {
        return {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        };
      },
      fetch: async (url, options) => {
        console.log('[tRPC] → Request:', url);
        console.log('[tRPC] → Method:', options?.method || 'GET');
        
        const startTime = Date.now();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          controller.abort();
          console.error('[tRPC] ❌ Request timeout after 60 seconds');
        }, 60000);
        
        try {
          const response = await fetch(url, {
            ...options,
            signal: controller.signal,
            headers: {
              ...options?.headers,
              'Content-Type': 'application/json',
            },
          });
          
          clearTimeout(timeoutId);
          
          const duration = Date.now() - startTime;
          console.log(`[tRPC] ✓ Response: ${response.status} (${duration}ms)`);
          
          if (!response.ok) {
            console.error('[tRPC] ❌ Response error:', response.status);
            const clonedResponse = response.clone();
            try {
              const text = await clonedResponse.text();
              console.error('[tRPC] Error body:', text.substring(0, 500));
              
              const contentType = response.headers.get('content-type');
              console.error('[tRPC] Content-Type:', contentType);
              
              if (contentType?.includes('text/html')) {
                console.error('[tRPC] ⚠️  Server returned HTML instead of JSON. This usually means:');
                console.error('[tRPC]     - The API endpoint is not found (404)');
                console.error('[tRPC]     - The backend is not running');
                console.error('[tRPC]     - The backend URL is incorrect');
                console.error('[tRPC] Check backend logs and verify URL:', trpcUrl);
                
                const errorResponse = new Response(
                  JSON.stringify({
                    error: {
                      message: 'Backend server returned HTML instead of JSON. The API endpoint may not exist.',
                      code: 'NOT_FOUND',
                      data: {
                        httpStatus: response.status,
                      },
                    },
                  }),
                  {
                    status: response.status,
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  }
                );
                return errorResponse;
              }
            } catch (err) {
              console.error('[tRPC] Could not read error body:', err);
            }
          }
          
          return response;
        } catch (error: any) {
          clearTimeout(timeoutId);
          const duration = Date.now() - startTime;
          console.error(`[tRPC] ❌ Fetch error after ${duration}ms:`, error);
          console.error('[tRPC] Error type:', error.constructor?.name);
          console.error('[tRPC] Error message:', error.message);
          console.error('[tRPC] Is network error?', error.message?.includes('fetch') || error.message?.includes('network'));
          console.error('[tRPC] URL that failed:', url);
          console.error('[tRPC] Expected backend URL:', trpcUrl);
          console.error('[tRPC] TROUBLESHOOTING TIPS:');
          console.error('[tRPC] 1. Check if backend is deployed and running');
          console.error('[tRPC] 2. Verify .env has EXPO_PUBLIC_RORK_API_BASE_URL set');
          console.error('[tRPC] 3. On Android, check network permissions in app.json');
          console.error('[tRPC] 4. Try opening', trpcUrl, 'in a browser');
          console.error('[tRPC] 5. Check if your device/emulator has internet access');
          console.error('[tRPC] 6. Current env var EXPO_PUBLIC_RORK_API_BASE_URL:', process.env.EXPO_PUBLIC_RORK_API_BASE_URL);
          console.error('[tRPC] 7. Restart the app to pick up new environment variables');
          
          if (error.name === 'AbortError') {
            throw new Error(`Request timeout after ${duration}ms. Backend may be unreachable at ${trpcUrl}. Please check if the backend is deployed and accessible.`);
          }
          
          throw error;
        }
      },
    }),
  ],
});

console.log('[tRPC] ✓ tRPC client initialized');