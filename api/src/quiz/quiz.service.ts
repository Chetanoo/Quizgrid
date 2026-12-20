import type {
  FinishTestRequest,
  StartTestRequest,
  TestResponse,
  TestResult,
} from '@quizgrid/shared';
import type { Db } from '../db/db.ts';
import { HttpError } from '../http/errors.ts';
import * as repository from './quiz.repository.ts';

// The rules of the quiz. This file knows nothing about Express and contains no SQL.

/** The most questions in one test. A section test takes the whole section: content.test.ts checks it. */
export const TEST_LENGTH = { section: 16, mix: 20 };

export async function startTest(
  db: Db,
  userId: number,
  request: StartTestRequest,
): Promise<TestResponse> {
  const { topicId, sectionId, source, mode } = request;

  // The test and its questions are saved together, or not at all.
  const testId = await db.transaction(async (tx) => {
    if (!(await repository.topicHasSection(tx, topicId, sectionId))) {
      throw new HttpError(404, 'topic_not_found', 'This topic or section does not exist');
    }

    const questionIds = await repository.pickRandomQuestions(tx, {
      userId,
      topicId,
      sectionId,
      source,
      limit: sectionId === null ? TEST_LENGTH.mix : TEST_LENGTH.section,
    });
    if (questionIds.length === 0) {
      throw new HttpError(409, 'no_questions', 'There are no questions for this choice');
    }

    return repository.insertTest(tx, { userId, topicId, sectionId, mode, questionIds });
  });

  return getTest(db, userId, testId);
}

export async function getTest(db: Db, userId: number, testId: string): Promise<TestResponse> {
  const test = await getOwnTest(db, userId, testId);
  const questions = await repository.listTestQuestions(db, testId);

  // The browser shows everything it gets, so a running exam must not send the solutions at all.
  const hideSolutions = test.mode === 'exam' && !test.finished;

  return {
    id: test.id,
    mode: test.mode,
    topic: { slug: test.topic_slug, name: test.topic_name },
    section: test.section,
    questions: hideSolutions
      ? questions.map((question) => ({ ...question, solution: null }))
      : questions,
    result: test.finished ? calculateResult(questions) : null,
  };
}

/** Saves an answer in practice mode. Only the first answer to a question counts. */
export async function answerQuestion(
  db: Db,
  userId: number,
  answer: { testId: string; questionId: number; optionId: number },
): Promise<void> {
  const { testId, questionId, optionId } = answer;

  const test = await getOwnTest(db, userId, testId);
  if (test.mode !== 'practice') {
    throw new HttpError(409, 'not_practice', 'Exam answers are sent when you finish');
  }

  const current = await repository.findAnswer(db, testId, questionId);
  if (!current) {
    throw new HttpError(404, 'question_not_found', 'This question is not in this test');
  }

  if (current.option_id === null) {
    if (test.finished) {
      throw new HttpError(409, 'test_finished', 'This test is already finished');
    }
    if (!(await repository.optionBelongsTo(db, optionId, questionId))) {
      throw new HttpError(400, 'wrong_option', 'This option belongs to another question');
    }
    if (await repository.saveFirstAnswer(db, answer)) return;
  }

  // There is an answer already. The same answer again is fine: the network may repeat a request.
  const saved = await repository.findAnswer(db, testId, questionId);
  if (saved?.option_id !== optionId) {
    throw new HttpError(409, 'already_answered', 'This question already has another answer');
  }
}

/** Finishes a test. An exam brings all its answers now, practice has saved them already. */
export async function finishTest(
  db: Db,
  userId: number,
  testId: string,
  { answers }: FinishTestRequest,
): Promise<TestResponse> {
  const test = await getOwnTest(db, userId, testId);
  if (test.mode === 'practice' && answers.length > 0) {
    throw new HttpError(409, 'not_exam', 'Practice answers are saved one by one');
  }

  await db.transaction(async (tx) => {
    // Only the first request gets through. A second one changes nothing and gets the same result.
    const isFirst = await repository.markFinished(tx, testId);
    if (!isFirst) return;

    const saved = await repository.saveExamAnswers(tx, testId, answers);
    if (saved !== answers.length) {
      // The error also undoes markFinished, so the exam is still running.
      throw new HttpError(400, 'wrong_answers', 'Some answers do not fit this test');
    }
  });

  return getTest(db, userId, testId);
}

/** Starts a new practice test with the questions that went wrong in a finished one. */
export async function retryIncorrect(
  db: Db,
  userId: number,
  testId: string,
): Promise<TestResponse> {
  const test = await getOwnTest(db, userId, testId);
  if (!test.finished) {
    throw new HttpError(409, 'test_running', 'Finish this test first');
  }

  const newTestId = await db.transaction(async (tx) => {
    const questionIds = await repository.listIncorrectQuestions(tx, testId);
    if (questionIds.length === 0) {
      throw new HttpError(409, 'no_questions', 'There is nothing to retry in this test');
    }

    return repository.insertTest(tx, {
      userId,
      topicId: test.topic_id,
      sectionId: test.section?.id ?? null,
      mode: 'practice',
      questionIds,
    });
  });

  return getTest(db, userId, newTestId);
}

async function getOwnTest(db: Db, userId: number, testId: string) {
  const test = await repository.findTest(db, testId, userId);
  if (!test) throw new HttpError(404, 'test_not_found', 'This test does not exist');
  return test;
}

/** The score is calculated each time and never saved, so it can't disagree with the answers. */
export function calculateResult(
  questions: Pick<repository.SolvedQuestion, 'section' | 'chosenOptionId' | 'solution'>[],
): TestResult {
  const sections = new Map<string, TestResult['sections'][number]>();
  let correct = 0;

  // Sorted, so the result always shows Junior first, wherever the questions were in the test.
  const sorted = questions.toSorted((a, b) => a.section.position - b.section.position);
  for (const question of sorted) {
    const { name, color } = question.section;
    const section = sections.get(name) ?? { name, color, correct: 0, total: 0 };
    sections.set(name, section);

    section.total += 1;
    if (question.chosenOptionId === question.solution.correctOptionId) {
      section.correct += 1;
      correct += 1;
    }
  }

  return { correct, total: questions.length, sections: [...sections.values()] };
}
