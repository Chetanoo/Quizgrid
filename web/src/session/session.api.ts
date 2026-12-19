import type { LoginRequest, SessionResponse } from '@quizgrid/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { request } from '../api/client.ts';
import { setNeedsLogin } from './login-state.ts';

export function useSession() {
  return useQuery({
    queryKey: ['session'],
    queryFn: () => request<SessionResponse>('GET', '/session'),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LoginRequest) => request<void>('POST', '/session', body),
    onSuccess: () => {
      // Forget everything from before: the failed requests, and the data of another user.
      queryClient.clear();
      setNeedsLogin(false);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => request<void>('DELETE', '/session'),
    onSuccess: () => {
      queryClient.clear();
      setNeedsLogin(true);
    },
  });
}
