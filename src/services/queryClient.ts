import { QueryClient } from '@tanstack/react-query';

/**
 * Account reads and writes go through `src/services/accountApi.ts`.
 * Do not cache invented Panchang, priest, or payment data.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});
