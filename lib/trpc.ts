import { createTRPCReact } from "@trpc/react-query";
import { httpLink } from "@trpc/client";
import type { AppRouter } from "@/backend/trpc/app-router";
import superjson from "superjson";

export const trpc = createTRPCReact<AppRouter>();

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_RORK_API_BASE_URL) {
    const url = process.env.EXPO_PUBLIC_RORK_API_BASE_URL;
    console.log('[tRPC] Using configured API base URL:', url);
    return url;
  }

  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    console.log('[tRPC] EXPO_PUBLIC_RORK_API_BASE_URL not set');
    console.log('[tRPC] Falling back to window.location.origin:', origin);
    console.log('[tRPC] Backend should be accessible at:', `${origin}/api/trpc`);
    return origin;
  }

  console.error('[tRPC] ⚠️  CRITICAL: Cannot determine backend URL');
  console.error('[tRPC] Not in browser environment and EXPO_PUBLIC_RORK_API_BASE_URL not set');
  console.error('[tRPC] Backend requests will fail');
  return '';
};

export const trpcClient = trpc.createClient({
  links: [
    httpLink({
      url: `${getBaseUrl()}/api/trpc`,
      transformer: superjson,
      fetch: async (url, options) => {
        console.log('[tRPC] Making request to:', url);
        try {
          const response = await fetch(url, options);
          console.log('[tRPC] Response status:', response.status);
          return response;
        } catch (error) {
          console.error('[tRPC] Fetch error:', error);
          throw error;
        }
      },
    }),
  ],
});