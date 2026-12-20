import type { TopicResponse, TopicSummary } from '@quizgrid/shared';
import { useQuery } from '@tanstack/react-query';
import { request } from '../api/client.ts';

// Every test changes these numbers. gcTime 0 forgets them when the page closes, so it never opens
// with old ones that change a moment later.

export function useTopics() {
  return useQuery({
    queryKey: ['topics'],
    queryFn: () => request<TopicSummary[]>('GET', '/topics'),
    gcTime: 0,
  });
}

export function useTopic(slug: string) {
  return useQuery({
    queryKey: ['topic', slug],
    queryFn: () => request<TopicResponse>('GET', `/topics/${encodeURIComponent(slug)}`),
    gcTime: 0,
  });
}
