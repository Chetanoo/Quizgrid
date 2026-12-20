import type { GuideResponse } from '@quizgrid/shared';
import { useQuery } from '@tanstack/react-query';
import { request } from '../api/client.ts';

export function useGuide(slug: string, sectionId: string) {
  return useQuery({
    queryKey: ['guide', slug, sectionId],
    queryFn: () =>
      request<GuideResponse>(
        'GET',
        `/topics/${encodeURIComponent(slug)}/guides/${encodeURIComponent(sectionId)}`,
      ),
    staleTime: 60 * 60 * 1000, // a guide changes only with a new version of the app
  });
}
