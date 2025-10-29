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

const baseUrl = getBaseUrl();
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
        
        try {
          const response = await fetch(url, {
            ...options,
            headers: {
              ...options?.headers,
              'Content-Type': 'application/json',
            },
          });
          
          const duration = Date.now() - startTime;
          console.log(`[tRPC] ✓ Response: ${response.status} (${duration}ms)`);
          
          if (!response.ok) {
            console.error('[tRPC] ❌ Response error:', response.status);
            const clonedResponse = response.clone();
            try {
              const text = await clonedResponse.text();
              console.error('[tRPC] Error body:', text.substring(0, 500));
            } catch {
              console.error('[tRPC] Could not read error body');
            }
          }
          
          return response;
        } catch (error: any) {
          const duration = Date.now() - startTime;
          console.error(`[tRPC] ❌ Fetch error after ${duration}ms:`, error);
          console.error('[tRPC] Error type:', error.constructor?.name);
          console.error('[tRPC] Error message:', error.message);
          console.error('[tRPC] Is network error?', error.message?.includes('fetch') || error.message?.includes('network'));
          throw error;
        }
      },
    }),
  ],
});

console.log('[tRPC] ✓ tRPC client initialized');