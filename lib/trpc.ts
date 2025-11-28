import { createTRPCReact } from "@trpc/react-query";
import { httpLink } from "@trpc/client";
import type { AppRouter } from "@/backend/trpc/app-router";
import superjson from "superjson";
import AsyncStorage from '@react-native-async-storage/async-storage';

export const trpc = createTRPCReact<AppRouter>();

const getBaseUrl = () => {
  const configuredUrl = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
  
  if (configuredUrl && configuredUrl.trim() !== '') {
    const url = configuredUrl.trim();
    console.log('[tRPC] ✓ Using configured API base URL:', url);
    return url;
  }

  if (typeof window !== 'undefined' && window.location) {
    const origin = window.location.origin;
    console.log('[tRPC] ⚠️  EXPO_PUBLIC_RORK_API_BASE_URL not set in .env');
    console.log('[tRPC] → Using window.location.origin:', origin);
    return origin;
  }

  const productionUrl = 'https://apitesting.ethicsshield.in';
  console.log('[tRPC] ⚠️  Using production API URL:', productionUrl);
  return productionUrl;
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


      // 🔥 Your advanced custom fetch logic (unchanged)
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
              "Content-Type": "application/json",
            },
          });

          clearTimeout(timeoutId);

          const duration = Date.now() - startTime;
          console.log(`[tRPC] ✓ Response: ${response.status} (${duration}ms)`);

          return response;
        } catch (error) {
          clearTimeout(timeoutId);
          throw error;
        }
      },
    }),
  ],
});

console.log("[tRPC] ✓ tRPC client initialized");
