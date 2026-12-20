import type { TestQuestion } from '@quizgrid/shared';

// Small questions about questions. No React here, so they are easy to test.

/** "answered" is for a running exam: nobody knows yet if the answer is correct. */
export type QuestionStatus = 'open' | 'answered' | 'correct' | 'incorrect' | 'skipped';

export const statusIcons = {
  open: null,
  answered: null,
  correct: 'check',
  incorrect: 'cross',
  skipped: 'dash',
} as const;

/** Without an answer, a question is open while the test runs, and skipped when it is finished. */
export function getStatus(
  { chosenOptionId, solution }: Pick<TestQuestion, 'chosenOptionId' | 'solution'>,
  finished: boolean,
): QuestionStatus {
  if (chosenOptionId === null) return finished ? 'skipped' : 'open';
  if (!solution) return 'answered';
  return chosenOptionId === solution.correctOptionId ? 'correct' : 'incorrect';
}

/** The next question without an answer. After the last one, it continues from the start. */
export function findNextOpen(questions: TestQuestion[], position: number): TestQuestion | null {
  const open = questions.filter(
    (question) => question.chosenOptionId === null && question.position !== position,
  );
  return open.find((question) => question.position > position) ?? open[0] ?? null;
}

export function countOpen(questions: TestQuestion[]): number {
  return questions.filter(({ chosenOptionId }) => chosenOptionId === null).length;
}

/** A, B, C or D, in the order on the screen. */
export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export function correctLetter({ options, solution }: TestQuestion): string {
  return optionLetter(options.findIndex(({ id }) => id === solution?.correctOptionId));
}
