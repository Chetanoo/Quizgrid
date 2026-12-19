import type { TopicResponse } from '@quizgrid/shared';
import { useQuery } from '@tanstack/react-query';
import { request } from '../api/client.ts';

export function useTopic(slug: string) {
  return useQuery({
    queryKey: ['topic', slug],
    queryFn: () => request<TopicResponse>('GET', `/topics/${encodeURIComponent(slug)}`),
  });
}
