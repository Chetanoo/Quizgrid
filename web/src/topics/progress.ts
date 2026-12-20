import type { SectionSummary } from '@quizgrid/shared';
import type { Bar } from '../components/ProgressBars.tsx';

type Counts = Pick<SectionSummary, 'total' | 'fresh' | 'mistakes'>;

export function sumSections(sections: Counts[]): Counts {
  const sum = (key: keyof Counts) => sections.reduce((result, section) => result + section[key], 0);
  return { total: sum('total'), fresh: sum('fresh'), mistakes: sum('mistakes') };
}

/** Progress means "I got it right". Having seen a question is not enough. */
export function countCorrect({ total, fresh, mistakes }: Counts): number {
  return total - fresh - mistakes;
}

/** The bar of one section. */
export function progressBar(section: Counts & { color: string }): Bar {
  return {
    total: section.total,
    correct: countCorrect(section),
    mistakes: section.mistakes,
    color: section.color,
  };
}
