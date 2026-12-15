import { createTRPCReact } from "@trpc/react-query";
import { httpLink } from "@trpc/client";
import type { AppRouter } from "@/types/trpc-router";
import superjson from "superjson";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notifyAuthExpired } from "@/lib/auth-session";

export const trpc = createTRPCReact<AppRouter>();

const PRODUCTION_API_URL = 'https://apitesting.ethicsshield.in';

const getBaseUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
  
  if (configuredUrl && configuredUrl.trim() !== '') {
    const url = configuredUrl.trim();
    const isRorkDevUrl = url.includes('rorktest.dev') || url.includes('rork.app');
    if (!isRorkDevUrl) {
      console.log('[tRPC] ✓ Using configured API base URL:', url);
      return url;
    }
    console.log('[tRPC] ⚠️ Configured URL is Rork preview URL, using production API instead');
  }

  console.log('[tRPC] ✓ Using production API URL:', PRODUCTION_API_URL);
  return PRODUCTION_API_URL;
};

export const baseUrl = getBaseUrl();
const ngrokHeaders: Record<string, string> = baseUrl.includes('ngrok')
  ? { 'ngrok-skip-browser-warning': 'true' }
  : {};
const trpcUrl = `${baseUrl}/api/trpc`;

console.log('[tRPC] Initializing tRPC client');
console.log('[tRPC] Full endpoint URL:', trpcUrl);

export const trpcClient = trpc.createClient({
  links: [
    httpLink({
      url: trpcUrl,
      transformer: superjson,

      // ⭐⭐⭐ Updated headers block -- token added ⭐⭐⭐
      headers: async () => {
        const token = await AsyncStorage.getItem("token");
        const user = await AsyncStorage.getItem("user");
        console.log("[tRPC] Current user from storage:", user ? JSON.parse(user) : "None");
        console.log("[tRPC] Using token:", token ? token.slice(0, 10) + "..." : "None");

        return {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "application/json",
            Accept: "application/json",
        };
     },


      // 🔥 Enhanced fetch logic with proper error handling
      fetch: async (url, options) => {
        const startTime = Date.now();
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          controller.abort();
          console.error("[tRPC] ❌ Request timeout after 60 seconds");
        }, 60000);

        try {
          const response = await fetch(url, {
            ...options,
            signal: controller.signal,
            headers: {
              ...options?.headers,
              ...ngrokHeaders,
              "Content-Type": "application/json",
              Accept: "application/json",
            },
          });

          clearTimeout(timeoutId);

          const duration = Date.now() - startTime;
          console.log(`[tRPC] ✓ Response: ${response.status} (${duration}ms)`);

          if (response.status === 401 && await AsyncStorage.getItem("token")) {
            notifyAuthExpired();
          }

          // Check if response is successful or if it's an error response
          if (!response.ok) {
            console.error("[tRPC] ❌ HTTP Error:", response.status);
            const contentType = response.headers.get('content-type');
            
            // If response is HTML (error page), log it
            if (contentType?.includes('text/html')) {
              console.error("[tRPC] ❌ Received HTML instead of JSON. Server may have encountered an error.");
              console.error("[tRPC] Response status:", response.status);
              
              // Return a JSON error response instead
              return new Response(
                JSON.stringify({
                  error: {
                    code: 'SERVER_ERROR',
                    message: `Server returned error: ${response.status}. Please try again.`,
                  },
                }),
                {
                  status: 500,
                  headers: { 'Content-Type': 'application/json' },
                }
              );
            }
          }

          return response;
        } catch (error) {
          clearTimeout(timeoutId);
          console.error("[tRPC] ❌ Fetch error:", error);
          
          // Return a JSON error response for network errors
          return new Response(
            JSON.stringify({
              error: {
                code: 'NETWORK_ERROR',
                message: error instanceof Error ? error.message : 'Network request failed',
              },
            }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            }
          );
        }
      },
    }),
  ],
});

console.log("[tRPC] ✓ tRPC client initialized");
