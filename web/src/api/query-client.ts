import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './client.ts';

/** Try again after network problems and 5xx. A 4xx gives the same reply every time. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status < 500;
  return !isClientError && failureCount < 3;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({ defaultOptions: { queries: { retry: shouldRetry } } });
}
