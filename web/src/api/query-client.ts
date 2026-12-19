import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { setNeedsLogin } from '../session/login-state.ts';
import { ApiError } from './client.ts';

/** Try again after network problems and 5xx. A 4xx gives the same reply every time. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError = error instanceof ApiError && error.status < 500;
  return !isClientError && failureCount < 3;
}

/** Every request ends up here when it fails, so one place notices that the login is gone. */
function checkLogin(error: Error): void {
  if (error instanceof ApiError && error.status === 401) setNeedsLogin(true);
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: checkLogin }),
    mutationCache: new MutationCache({ onError: checkLogin }),
    defaultOptions: { queries: { retry: shouldRetry } },
  });
}
