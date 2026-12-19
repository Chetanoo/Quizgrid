import type { SectionSummary } from '@quizgrid/shared';
import type { Square } from '../components/Squares.tsx';

type Counts = Pick<SectionSummary, 'total' | 'fresh' | 'mistakes'>;

export function sumSections(sections: Counts[]): Counts {
  const sum = (key: keyof Counts) => sections.reduce((result, section) => result + section[key], 0);
  return { total: sum('total'), fresh: sum('fresh'), mistakes: sum('mistakes') };
}

/** One square per question. The answered ones are filled. */
export function progressSquares(section: Counts & { color: string }): Square[] {
  const answered = section.total - section.fresh;
  return Array.from({ length: section.total }, (_, index) => ({
    filled: index < answered,
    color: section.color,
  }));
}

/** A mix has too many questions for one square each, so 15 squares show the share. */
export function mixSquares(sections: SectionSummary[]): Square[] {
  const length = 15;
  const { total, fresh } = sumSections(sections);
  const filled = total === 0 ? 0 : Math.round(((total - fresh) / total) * length);
  return Array.from({ length }, (_, index) => ({
    filled: index < filled,
    color: sections[index % sections.length]?.color ?? 'mix',
  }));
}
