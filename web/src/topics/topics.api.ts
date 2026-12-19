import type { TopicResponse } from '@quizgrid/shared';
import { useQuery } from '@tanstack/react-query';
import { request } from '../api/client.ts';

export function useTopic(slug: string) {
  return useQuery({
    queryKey: ['topic', slug],
    queryFn: () => request<TopicResponse>('GET', `/topics/${encodeURIComponent(slug)}`),
    // Every test changes these numbers. Forget them when the page closes, so it never opens with
    // old ones that change a moment later.
    gcTime: 0,
  });
}
