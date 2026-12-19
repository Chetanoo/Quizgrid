import type { FinishTestRequest } from '@quizgrid/shared';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// The answers of a running exam. The server gets them only at the end, so until then this is
// the only copy. "persist" keeps it in localStorage, so a refresh loses nothing.

/** Question id → option id */
type Answers = Record<number, number>;

interface ExamAnswers {
  byTest: Record<string, Answers>;
  select: (testId: string, questionId: number, optionId: number) => void;
  clear: (testId: string) => void;
}

export const useExamAnswersStore = create<ExamAnswers>()(
  persist(
    (set) => ({
      byTest: {},

      select: (testId, questionId, optionId) =>
        set(({ byTest }) => ({
          byTest: { ...byTest, [testId]: { ...byTest[testId], [questionId]: optionId } },
        })),

      clear: (testId) =>
        set(({ byTest }) => {
          const others = { ...byTest };
          delete others[testId];
          return { byTest: others };
        }),
    }),
    { name: 'quizgrid-exam-answers' },
  ),
);

// Always the same object. A new {} on each call would look like a change and render forever.
const noAnswers: Answers = {};

export function useExamAnswers(testId: string): Answers {
  return useExamAnswersStore((state) => state.byTest[testId] ?? noAnswers);
}

/** The shape that the API expects. Keys of an object are always strings, so they need Number(). */
export function toRequest(answers: Answers): FinishTestRequest {
  return {
    answers: Object.entries(answers).map(([questionId, optionId]) => ({
      questionId: Number(questionId),
      optionId,
    })),
  };
}
