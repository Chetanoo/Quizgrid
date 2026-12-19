import type { TestQuestion } from '@quizgrid/shared';

// Small questions about questions. No React here, so they are easy to test.

export type QuestionStatus = 'correct' | 'incorrect' | 'open';

/** A skipped question is open while the test runs, and incorrect when it is finished. */
export function getStatus(
  question: Pick<TestQuestion, 'chosenOptionId' | 'correctOptionId'>,
  finished: boolean,
): QuestionStatus {
  if (question.chosenOptionId === null) return finished ? 'incorrect' : 'open';
  return question.chosenOptionId === question.correctOptionId ? 'correct' : 'incorrect';
}

/** The next question without an answer. After the last one, it continues from the start. */
export function findNextOpen(questions: TestQuestion[], position: number): TestQuestion | null {
  const open = questions.filter(
    (question) => question.chosenOptionId === null && question.position !== position,
  );
  return open.find((question) => question.position > position) ?? open[0] ?? null;
}

/** A, B, C or D, in the order on the screen. */
export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export function correctLetter(question: TestQuestion): string {
  return optionLetter(question.options.findIndex(({ id }) => id === question.correctOptionId));
}
