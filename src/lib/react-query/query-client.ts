import { isServer, QueryClient } from "@tanstack/react-query";
import { isNetworkError } from "ky";

const RETRYABLE_STATUS_CODES = [500, 502, 503, 504];

const shouldRetryQuery = (failureCount: number, error: Error) => {
  if (failureCount >= 1) return false;
  if (isNetworkError(error)) return true;

  const status = (error as { response?: { status?: number } }).response?.status;
  return status !== undefined && RETRYABLE_STATUS_CODES.includes(status);
};

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: isServer ? false : shouldRetryQuery,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: false,
      },
    },
  });

let browserQueryClient: QueryClient | undefined;

export const getQueryClient = () => {
  if (isServer) return createQueryClient();

  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
};
