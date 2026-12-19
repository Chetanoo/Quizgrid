import type { StartTestRequest, TestQuestion, TestResponse, TestResult } from '@quizgrid/shared';
import type { Db } from '../db/db.ts';
import { HttpError } from '../http/errors.ts';
import * as repository from './quiz.repository.ts';

// The rules of the quiz. This file knows nothing about Express and contains no SQL.

export const TEST_LENGTH = { section: 15, mix: 20 };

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

  return {
    id: test.id,
    mode: test.mode,
    topic: { slug: test.topic_slug, name: test.topic_name },
    section: test.section,
    questions,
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

export async function finishTest(db: Db, userId: number, testId: string): Promise<TestResponse> {
  await repository.markFinished(db, testId, userId);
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
  questions: Pick<TestQuestion, 'section' | 'chosenOptionId' | 'correctOptionId'>[],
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
    if (question.chosenOptionId === question.correctOptionId) {
      section.correct += 1;
      correct += 1;
    }
  }

  return { correct, total: questions.length, sections: [...sections.values()] };
}
