import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/services/api-error";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      retry: (failureCount, error) => {
        // 401/403 não se resolvem repetindo a request
        if (ApiError.isApiError(error) && (error.status === 401 || error.status === 403)) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});
