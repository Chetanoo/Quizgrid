import type { SectionSummary } from '@quizgrid/shared';
import type { Square } from '../components/Squares.tsx';

type Counts = Pick<SectionSummary, 'total' | 'fresh' | 'mistakes'>;

export function sumSections(sections: Counts[]): Counts {
  const sum = (key: keyof Counts) => sections.reduce((result, section) => result + section[key], 0);
  return { total: sum('total'), fresh: sum('fresh'), mistakes: sum('mistakes') };
}

/** Progress means "I got it right". Having seen a question is not enough. */
export function countCorrect({ total, fresh, mistakes }: Counts): number {
  return total - fresh - mistakes;
}

/** One square per question: first the correct ones, then the mistakes, then the fresh ones. */
export function progressSquares(section: Counts & { color: string }): Square[] {
  const correct = countCorrect(section);
  const seen = correct + section.mistakes;
  return makeSquares(section.total, correct, seen, section.color);
}

/** Every card has three rows of squares, so the cards look alike. */
const ROWS = 3;

export function countColumns({ total }: Pick<Counts, 'total'>): number {
  return Math.ceil(total / ROWS);
}

/**
 * A mix has too many questions for one square each. So each section gets a column with 3 squares.
 * The numbers are rounded down: the last square is full only when the whole section is correct.
 */
export function mixSquares(sections: (Counts & { color: string })[]): Square[] {
  const columns = sections.map((section) => {
    const share = (count: number) => Math.floor((count * ROWS) / section.total);
    const correct = countCorrect(section);
    return makeSquares(ROWS, share(correct), share(correct + section.mistakes), section.color);
  });

  // The grid is filled row by row: first the top square of every column, then the next ones.
  return Array.from({ length: ROWS }, (_, row) =>
    columns.flatMap((column) => column[row] ?? []),
  ).flat();
}

function makeSquares(length: number, correct: number, seen: number, color: string): Square[] {
  return Array.from({ length }, (_, index) => ({
    status: index < correct ? 'correct' : index < seen ? 'mistake' : 'fresh',
    color,
  }));
}
