import type {
  ErrorResponse,
  FinishTestRequest,
  GuideResponse,
  TestMode,
  TestQuestion,
  TestResponse,
  TopicResponse,
  TopicSummary,
} from '@quizgrid/shared';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { createApp } from './app.ts';
import { agents } from './content/agents.ts';
import { databases } from './content/databases.ts';
import { nextjs } from './content/nextjs.ts';
import { node } from './content/node.ts';
import { react } from './content/react.ts';
import type { TopicContent } from './content/types.ts';
import type { Db } from './db/db.ts';
import { seedTopic } from './db/seed.ts';
import { createTestDb } from './db/test-db.ts';
import { resetPassword } from './session/session.service.ts';

// These tests send real requests through all layers, down to a real Postgres.

let db: Db;
let app: ReturnType<typeof createApp>;
/** Sends requests like one browser: it remembers the login cookie. */
let me: ReturnType<typeof request.agent>;

beforeAll(async () => {
  db = await createTestDb();
  await seedTopic(db, react);
  await seedTopic(db, withoutGuides(node));
  await seedTopic(db, databases);
  await seedTopic(db, agents);
  await seedTopic(db, nextjs);
  app = createApp(db);
});

beforeEach(async () => {
  await db.run('truncate users restart identity cascade');
  const password = await resetPassword(db, 'Me');
  await resetPassword(db, 'Somebody else');

  me = request.agent(app);
  await me.post('/api/session').send({ password }).expect(204);
});

afterAll(async () => {
  await db.close();
});

/** A topic whose guides are not written yet, like every new topic at the start. */
function withoutGuides(topic: TopicContent): TopicContent {
  const copy = structuredClone(topic);
  for (const section of copy.sections) {
    delete section.guide;
    for (const question of section.questions) delete question.guideHeading;
  }
  return copy;
}

// --- Helpers: each one is a step that the user does in the app.

async function getTopic() {
  const response = await me.get('/api/topics/react').expect(200);
  return response.body as TopicResponse;
}

async function getSection(name: string) {
  const { sections } = await getTopic();
  const section = sections.find((candidate) => candidate.name === name);
  if (!section) throw new Error(`No section ${name}`);
  return section;
}

async function start(section: string | null, source = 'all', mode: TestMode = 'practice') {
  const topic = await getTopic();
  const sectionId = section === null ? null : (await getSection(section)).id;
  return me.post('/api/tests').send({ topicId: topic.id, sectionId, source, mode });
}

async function startOk(section: string | null, source = 'all', mode: TestMode = 'practice') {
  const response = await start(section, source, mode);
  expect(response.status).toBe(201);
  return response.body as TestResponse;
}

function answer(testId: string, questionId: number, optionId: number) {
  return me.put(`/api/tests/${testId}/answers/${questionId}`).send({ optionId });
}

async function reload(testId: string) {
  const response = await me.get(`/api/tests/${testId}`).expect(200);
  return response.body as TestResponse;
}

function sendFinish(testId: string, answers: FinishTestRequest['answers'] = []) {
  return me.post(`/api/tests/${testId}/finish`).send({ answers });
}

async function finish(testId: string, answers?: FinishTestRequest['answers']) {
  const response = await sendFinish(testId, answers).expect(200);
  return response.body as TestResponse;
}

const right = (question: TestQuestion) => question.solution!.correctOptionId;
const wrong = (question: TestQuestion) =>
  question.options.find((option) => option.id !== right(question))!.id;

const errorCode = (response: { body: unknown }) => (response.body as ErrorResponse).error.code;

// --- Tests

test('GET /api/health says the API is running', async () => {
  const response = await request(app).get('/api/health');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: 'ok' });
});

describe('topic', () => {
  test('shows all sections, and everything is fresh at first', async () => {
    const topic = await getTopic();

    expect(topic.name).toBe('React');
    expect(topic.sections.map((section) => section.name)).toEqual([
      'Junior',
      'Mid',
      'Senior',
      'Architecture',
      'Performance',
    ]);
    for (const section of topic.sections) {
      expect(section).toMatchObject({ total: 15, fresh: 15, mistakes: 0 });
    }
  });

  test('the list has all topics, each with its own numbers', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await answer(quiz.id, question.id, wrong(question));

    const { body } = (await me.get('/api/topics').expect(200)) as { body: TopicSummary[] };

    expect(body.map(({ slug }) => slug)).toEqual([
      'react',
      'node',
      'databases',
      'agents',
      'nextjs',
    ]);
    expect(body.map(({ sections }) => sections.length)).toEqual([5, 5, 5, 5, 5]);
    expect(body[0]!.sections[0]).toMatchObject({ name: 'Junior', fresh: 14, mistakes: 1 });
    expect(body[1]!.sections[0]).toMatchObject({ name: 'Junior', fresh: 15, mistakes: 0 });
  });

  test('an unknown topic gives 404', async () => {
    await me.get('/api/topics/cooking').expect(404);
  });

  test('a guide comes with its text and the list of all guides', async () => {
    const mid = await getSection('Mid');
    expect(mid.hasGuide).toBe(true);

    const response = await me.get(`/api/topics/react/guides/${mid.id}`).expect(200);
    const guide = response.body as GuideResponse;

    expect(guide.topic).toEqual({ slug: 'react', name: 'React' });
    expect(guide.section).toEqual({ id: mid.id, name: 'Mid', color: 'teal' });
    expect(guide.text).toContain('### Rules of Hooks');
    expect(guide.sections).toHaveLength(5);
  });

  test('no guide: wrong section, wrong topic, or not written yet', async () => {
    const junior = await getSection('Junior');
    const { body } = (await me.get('/api/topics').expect(200)) as { body: TopicSummary[] };
    const nodeJunior = body[1]!.sections[0]!;
    expect(nodeJunior.hasGuide).toBe(false);

    await me.get('/api/topics/react/guides/9999').expect(404);
    await me.get(`/api/topics/node/guides/${junior.id}`).expect(404);
    await me.get(`/api/topics/cooking/guides/${junior.id}`).expect(404);
    await me.get(`/api/topics/node/guides/${nodeJunior.id}`).expect(404);
    await me.get('/api/topics/react/guides/junior').expect(400);
  });

  test('a guide needs a login', async () => {
    const { id } = await getSection('Junior');
    await request(app).get(`/api/topics/react/guides/${id}`).expect(401);
  });
});

describe('start', () => {
  test('a section gives its 15 questions, numbered from 1', async () => {
    const quiz = await startOk('Mid');

    expect(quiz.questions.map((question) => question.position)).toEqual(
      Array.from({ length: 15 }, (_, index) => index + 1),
    );
    expect(new Set(quiz.questions.map((question) => question.id)).size).toBe(15);
    expect(quiz.questions.every((question) => question.section.name === 'Mid')).toBe(true);
    expect(quiz.result).toBeNull();
  });

  test('a section with 20 questions gives all of them', async () => {
    const topic = (await me.get('/api/topics/agents').expect(200)).body as TopicResponse;

    const response = await me
      .post('/api/tests')
      .send({ topicId: topic.id, sectionId: topic.sections[0]!.id, source: 'all', mode: 'exam' })
      .expect(201);

    expect((response.body as TestResponse).questions).toHaveLength(20);
  });

  test('a mix gives 20 questions', async () => {
    const quiz = await startOk(null);

    expect(quiz.questions).toHaveLength(20);
  });

  test('practice includes the correct option and the explanation', async () => {
    const { questions } = await startOk('Junior');

    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      expect(question.options.map((option) => option.id)).toContain(right(question));
      expect(question.solution!.explanation).not.toBe('');
      expect(question.chosenOptionId).toBeNull();
    }
  });

  test('the solution knows where the guide explains it', async () => {
    const junior = await getSection('Junior');
    const { questions } = await startOk('Junior');

    const question = questions.find(({ text }) => text.startsWith('What is JSX'))!;
    expect(question.solution!.guide).toEqual({ sectionId: junior.id, heading: 'JSX' });
  });

  test('without a guide, the solution has no link', async () => {
    const { body: node } = (await me.get('/api/topics/node').expect(200)) as {
      body: TopicResponse;
    };
    const request = { topicId: node.id, sectionId: null, source: 'all', mode: 'practice' };
    const { body: quiz } = (await me.post('/api/tests').send(request).expect(201)) as {
      body: TestResponse;
    };

    expect(quiz.questions.every(({ solution }) => solution!.guide === null)).toBe(true);
  });

  test('options are shuffled in each test, but keep their order after a page refresh', async () => {
    const first = await startOk('Junior');
    const second = await startOk('Junior');

    const optionOrder = (quiz: TestResponse) =>
      quiz.questions
        .toSorted((a, b) => a.id - b.id)
        .map((question) => question.options.map((option) => option.id));

    expect(optionOrder(second)).not.toEqual(optionOrder(first));
    expect(await reload(first.id)).toEqual(first);
  });

  test.each([
    ['an unknown mode', { mode: 'quick' }],
    ['an unknown source', { source: 'easy' }],
    ['a missing topic', { topicId: undefined }],
  ])('refuses %s', async (_name, change) => {
    const topic = await getTopic();
    const body = { topicId: topic.id, sectionId: null, source: 'all', mode: 'practice', ...change };

    const response = await me.post('/api/tests').send(body);

    expect(response.status).toBe(400);
  });

  test('refuses a section that does not exist', async () => {
    const topic = await getTopic();
    await me
      .post('/api/tests')
      .send({ topicId: topic.id, sectionId: 9999, source: 'all', mode: 'practice' })
      .expect(404);
  });

  test('refuses a body that is not JSON', async () => {
    const response = await me
      .post('/api/tests')
      .set('Content-Type', 'application/json')
      .send('{ oops');

    expect(response.status).toBe(400);
  });
});

describe('answer', () => {
  test('saves the answer', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;

    await answer(quiz.id, question.id, wrong(question)).expect(204);

    const { questions } = await reload(quiz.id);
    expect(questions[0]!.chosenOptionId).toBe(wrong(question));
  });

  test('the same answer twice is fine, but a different one is refused', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await answer(quiz.id, question.id, wrong(question)).expect(204);

    await answer(quiz.id, question.id, wrong(question)).expect(204);
    const changed = await answer(quiz.id, question.id, right(question));

    expect(changed.status).toBe(409);
    expect(errorCode(changed)).toBe('already_answered');
  });

  test('refuses an option that belongs to another question', async () => {
    const quiz = await startOk('Junior');
    const [first, second] = quiz.questions;

    const response = await answer(quiz.id, first!.id, right(second!));

    expect(response.status).toBe(400);
  });

  test('refuses a question that is not in the test', async () => {
    const junior = await startOk('Junior');
    const mid = await startOk('Mid');
    const question = mid.questions[0]!;

    await answer(junior.id, question.id, right(question)).expect(404);
  });

  test('refuses a new answer after the test is finished', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await finish(quiz.id);

    const response = await answer(quiz.id, question.id, right(question));

    expect(response.status).toBe(409);
    expect(errorCode(response)).toBe('test_finished');
  });
});

describe('finish', () => {
  test('counts the score per section, and an empty question counts as wrong', async () => {
    const quiz = await startOk('Junior');
    const [first, second] = quiz.questions;
    await answer(quiz.id, first!.id, right(first!));
    await answer(quiz.id, second!.id, wrong(second!));

    const { result } = await finish(quiz.id);

    expect(result).toEqual({
      correct: 1,
      total: 15,
      sections: [{ name: 'Junior', color: 'blue', correct: 1, total: 15 }],
    });
  });

  test('lists the sections of a mix in their usual order', async () => {
    const quiz = await startOk(null);
    const { result } = await finish(quiz.id);

    const usual = (await getTopic()).sections.map((section) => section.name);
    const shown = result!.sections.map((section) => section.name);
    expect(shown).toEqual(usual.filter((name) => shown.includes(name)));
  });

  test('a double click gives the same result and keeps the first time', async () => {
    const quiz = await startOk('Junior');
    const finishedAt = () => db.query('select finished_at from tests where id = $1', [quiz.id]);

    const first = await finish(quiz.id);
    const time = await finishedAt();
    const second = await finish(quiz.id);

    expect(second).toEqual(first);
    expect(await finishedAt()).toEqual(time);
  });
});

describe('exam', () => {
  const startExam = () => startOk('Junior', 'all', 'exam');

  /** An exam doesn't tell the solutions, so the tests look into the database. */
  async function findOptions(question: TestQuestion) {
    const rows = await db.query<{ id: number; is_correct: boolean }>(
      'select id, is_correct from options where question_id = $1',
      [question.id],
    );
    return {
      right: rows.find((row) => row.is_correct)!.id,
      wrong: rows.find((row) => !row.is_correct)!.id,
    };
  }

  test('a running exam does not give away the solutions', async () => {
    const exam = await startExam();

    for (const { questions } of [exam, await reload(exam.id)]) {
      expect(questions).toHaveLength(15);
      expect(questions.every((question) => question.solution === null)).toBe(true);
    }
    expect(JSON.stringify(exam)).not.toMatch(/correct|explanation|guide/i);
  });

  test('finish saves all answers and shows the solutions', async () => {
    const exam = await startExam();
    const [first, second] = exam.questions;
    const answers = [
      { questionId: first!.id, optionId: (await findOptions(first!)).right },
      { questionId: second!.id, optionId: (await findOptions(second!)).wrong },
    ];

    const finished = await finish(exam.id, answers);

    expect(finished.result).toMatchObject({ correct: 1, total: 15 });
    expect(finished.questions.map((question) => question.chosenOptionId).slice(0, 3)).toEqual([
      answers[0]!.optionId,
      answers[1]!.optionId,
      null,
    ]);
    expect(finished.questions.every((question) => question.solution !== null)).toBe(true);
    expect(await getSection('Junior')).toMatchObject({ fresh: 13, mistakes: 1 });
  });

  test('only the first finish counts', async () => {
    const exam = await startExam();
    const question = exam.questions[0]!;
    const options = await findOptions(question);

    const first = await finish(exam.id, [{ questionId: question.id, optionId: options.wrong }]);
    const second = await finish(exam.id, [{ questionId: question.id, optionId: options.right }]);

    expect(first.result!.correct).toBe(0);
    expect(second).toEqual(first);
  });

  test('with one wrong answer in the list nothing is saved, and the exam goes on', async () => {
    const exam = await startExam();
    const [first, second] = exam.questions;
    const good = { questionId: first!.id, optionId: first!.options[0]!.id };
    const mixedUp = { questionId: second!.id, optionId: first!.options[0]!.id };
    const other = (await startOk('Mid', 'all', 'exam')).questions[0]!;
    const notInTest = { questionId: other.id, optionId: other.options[0]!.id };

    await sendFinish(exam.id, [good, mixedUp]).expect(400);
    await sendFinish(exam.id, [good, notInTest]).expect(400);
    await sendFinish(exam.id, [good, good]).expect(400);

    const running = await reload(exam.id);
    expect(running.result).toBeNull();
    expect(running.questions[0]!.chosenOptionId).toBeNull();
  });

  test('single answers are only for practice, and a list is only for exams', async () => {
    const exam = await startExam();
    const practice = await startOk('Junior');
    const question = exam.questions[0]!;
    const optionId = question.options[0]!.id;

    expect(errorCode(await answer(exam.id, question.id, optionId).expect(409))).toBe(
      'not_practice',
    );
    const response = await sendFinish(practice.id, [{ questionId: question.id, optionId }]);
    expect(response.status).toBe(409);
    expect((await reload(practice.id)).result).toBeNull();
  });
});

describe('unfinished test', () => {
  const getUnfinished = async () => (await getTopic()).unfinishedTest;

  test('there is none at first', async () => {
    expect(await getUnfinished()).toBeNull();
  });

  test('shows the progress of a running practice', async () => {
    const quiz = await startOk('Mid');
    const question = quiz.questions[0]!;
    await answer(quiz.id, question.id, wrong(question));

    expect(await getUnfinished()).toEqual({
      id: quiz.id,
      mode: 'practice',
      section: { name: 'Mid', color: 'teal' },
      answered: 1,
      total: 15,
    });
  });

  test('works for an exam with a mix', async () => {
    const exam = await startOk(null, 'all', 'exam');

    expect(await getUnfinished()).toEqual({
      id: exam.id,
      mode: 'exam',
      section: null,
      answered: 0,
      total: 20,
    });
  });

  test('a finished test is gone, and an older one does not come back', async () => {
    await startOk('Junior');
    const newest = await startOk('Mid');
    expect(await getUnfinished()).toMatchObject({ id: newest.id });

    await finish(newest.id);

    expect(await getUnfinished()).toBeNull();
  });

  test('is not shown to another user', async () => {
    await startOk('Junior');
    await db.query(
      "update tests set user_id = (select id from users where name = 'Somebody else')",
    );

    expect(await getUnfinished()).toBeNull();
  });
});

describe('retry', () => {
  test('starts a new test with the wrong and the skipped questions', async () => {
    const quiz = await startOk('Junior');
    const [first, second, ...skipped] = quiz.questions;
    await answer(quiz.id, first!.id, right(first!));
    await answer(quiz.id, second!.id, wrong(second!));
    await finish(quiz.id);

    const response = await me.post(`/api/tests/${quiz.id}/retry`).expect(201);

    const retry = response.body as TestResponse;
    const ids = (questions: TestQuestion[]) => questions.map(({ id }) => id).toSorted();
    expect(retry.id).not.toBe(quiz.id);
    expect(retry.section?.name).toBe('Junior');
    expect(retry.questions.every((question) => question.chosenOptionId === null)).toBe(true);
    expect(ids(retry.questions)).toEqual(ids([second!, ...skipped]));
  });

  test('refuses a test that is still running', async () => {
    const quiz = await startOk('Junior');
    await me.post(`/api/tests/${quiz.id}/retry`).expect(409);
  });

  test('refuses a test without mistakes', async () => {
    const quiz = await startOk('Junior');
    for (const question of quiz.questions) await answer(quiz.id, question.id, right(question));
    await finish(quiz.id);

    const response = await me.post(`/api/tests/${quiz.id}/retry`);

    expect(response.status).toBe(409);
    expect(errorCode(response)).toBe('no_questions');
  });
});

describe('fresh and mistakes', () => {
  test('an answered question is no longer fresh, and a skipped one still is', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await answer(quiz.id, question.id, right(question));

    expect(await getSection('Junior')).toMatchObject({ fresh: 14, mistakes: 0 });

    const fresh = await startOk('Junior', 'fresh');
    expect(fresh.questions).toHaveLength(14);
    expect(fresh.questions.map(({ id }) => id)).not.toContain(question.id);
  });

  test('a question leaves Mistakes after a correct answer, and comes back after a wrong one', async () => {
    const monday = await startOk('Junior');
    const question = monday.questions[0]!;
    await answer(monday.id, question.id, wrong(question));
    expect(await getSection('Junior')).toMatchObject({ mistakes: 1 });

    const tuesday = await startOk('Junior', 'mistakes');
    expect(tuesday.questions.map(({ id }) => id)).toEqual([question.id]);
    await answer(tuesday.id, question.id, right(question));
    expect(await getSection('Junior')).toMatchObject({ mistakes: 0 });

    const wednesday = await startOk('Junior');
    await answer(wednesday.id, question.id, wrong(question));
    expect(await getSection('Junior')).toMatchObject({ mistakes: 1, fresh: 14 });
  });

  test('says so when there is nothing to practice', async () => {
    const response = await start('Junior', 'mistakes');

    expect(response.status).toBe(409);
    expect(errorCode(response)).toBe('no_questions');
  });
});

describe('other users', () => {
  test('a test of another user looks like it does not exist', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await db.query(
      "update tests set user_id = (select id from users where name = 'Somebody else')",
    );

    await me.get(`/api/tests/${quiz.id}`).expect(404);
    await answer(quiz.id, question.id, right(question)).expect(404);
    await sendFinish(quiz.id).expect(404);
    await me.post(`/api/tests/${quiz.id}/retry`).expect(404);

    const [row] = await db.query<{ finished_at: unknown }>('select finished_at from tests');
    expect(row?.finished_at).toBeNull();
  });

  test('their answers do not change my numbers', async () => {
    const quiz = await startOk('Junior');
    const question = quiz.questions[0]!;
    await answer(quiz.id, question.id, wrong(question));
    await db.query(
      "update tests set user_id = (select id from users where name = 'Somebody else')",
    );

    expect(await getSection('Junior')).toMatchObject({ fresh: 15, mistakes: 0 });
  });
});
