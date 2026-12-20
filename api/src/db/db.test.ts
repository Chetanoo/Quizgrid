import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { react } from '../content/react.ts';
import type { OptionContent, TopicContent } from '../content/types.ts';
import type { Db } from './db.ts';
import { migrate } from './migrate.ts';
import { seedTopic } from './seed.ts';
import { clear, createTestDb } from './test-db.ts';

let db: Db;

beforeAll(async () => {
  db = await createTestDb();
});

beforeEach(async () => {
  await clear(db);
});

afterAll(async () => {
  await db.close();
});

/** A small topic with two questions. Tests change a copy of it. */
function sampleTopic(): TopicContent {
  const options = (): OptionContent[] => [{ text: 'Right', isCorrect: true }, { text: 'Wrong' }];
  return {
    slug: 'sample',
    name: 'Sample',
    sections: [
      {
        name: 'Basics',
        description: 'The first steps',
        color: 'blue',
        questions: [
          { key: 'q1', text: 'First?', explanation: 'Because.', options: options() },
          { key: 'q2', text: 'Second?', explanation: 'Because.', options: options() },
        ],
      },
    ],
  };
}

const allQuestions = () =>
  db.query<{ id: number; key: string; text: string; retired: boolean }>(
    'select id, key, text, retired_at is not null as retired from questions order by key',
  );

test('running the migrations again does nothing', async () => {
  expect(await migrate(db)).toEqual([]);
});

test('loads 75 React questions, 15 in each section, with four options and one correct', async () => {
  await seedTopic(db, react);

  const sections = await db.query(`
    select s.name, count(*)::int as questions
    from sections s join questions q on q.section_id = s.id
    group by s.id order by s.position
  `);
  expect(sections).toEqual([
    { name: 'Junior', questions: 15 },
    { name: 'Mid', questions: 15 },
    { name: 'Senior', questions: 15 },
    { name: 'Architecture', questions: 15 },
    { name: 'Performance', questions: 15 },
  ]);

  const broken = await db.query(`
    select question_id from options group by question_id
    having count(*) <> 4 or count(*) filter (where is_correct) <> 1
  `);
  expect(broken).toEqual([]);
});

test('loading twice creates no duplicates', async () => {
  await seedTopic(db, sampleTopic());
  const before = await allQuestions();

  await seedTopic(db, sampleTopic());

  expect(await allQuestions()).toEqual(before);
});

test('a fixed typo changes the text but keeps the id', async () => {
  await seedTopic(db, sampleTopic());
  const [before] = await allQuestions();

  const topic = sampleTopic();
  topic.sections[0]!.questions[0]!.text = 'First, fixed?';
  await seedTopic(db, topic);

  const [after] = await allQuestions();
  expect(after).toEqual({ ...before, text: 'First, fixed?' });
});

test('a guide can be added to a section and its questions later', async () => {
  await seedTopic(db, sampleTopic());

  const topic = sampleTopic();
  topic.sections[0]!.guide = '### Start here';
  topic.sections[0]!.questions[0]!.guideHeading = 'Start here';
  await seedTopic(db, topic);

  const rows = await db.query(`
    select s.guide, q.guide_heading from sections s join questions q on q.section_id = s.id
    where q.key = 'q1'
  `);
  expect(rows).toEqual([{ guide: '### Start here', guide_heading: 'Start here' }]);
});

test('the correct option can move to another position', async () => {
  const topic = sampleTopic();
  topic.sections[0]!.questions[0]!.options = [
    { text: 'Wrong' },
    { text: 'Right', isCorrect: true },
  ];
  await seedTopic(db, topic);

  await seedTopic(db, sampleTopic());

  const correct = await db.query(`
    select o.position from options o join questions q on q.id = o.question_id
    where q.key = 'q1' and o.is_correct
  `);
  expect(correct).toEqual([{ position: 1 }]);
});

test('a removed question is retired, not deleted, and can come back', async () => {
  await seedTopic(db, sampleTopic());

  const shorter = sampleTopic();
  shorter.sections[0]!.questions.pop();
  await seedTopic(db, shorter);
  expect(await allQuestions()).toMatchObject([
    { key: 'q1', retired: false },
    { key: 'q2', retired: true },
  ]);

  await seedTopic(db, sampleTopic());
  expect(await allQuestions()).toMatchObject([{ retired: false }, { retired: false }]);
});

test('bad content changes nothing', async () => {
  const topic = sampleTopic();
  delete topic.sections[0]!.questions[1]!.options[0]!.isCorrect;

  await expect(seedTopic(db, topic)).rejects.toThrow('q2 needs exactly one correct option');

  expect(await allQuestions()).toEqual([]);
});

test('the database refuses an answer that belongs to another question', async () => {
  await seedTopic(db, sampleTopic());
  await db.run(`
    insert into users (name) values ('Ann');
    insert into tests (user_id, topic_id, mode) select u.id, t.id, 'practice' from users u, topics t;
    insert into test_questions (test_id, question_id, position)
      select t.id, q.id, 1 from tests t, questions q where q.key = 'q1';
  `);

  const answerWithOptionOf = (key: string) =>
    db.query(
      `update test_questions set answered_at = now(), option_id = (
         select o.id from options o join questions q on q.id = o.question_id
         where q.key = $1 and o.position = 1
       ) returning option_id`,
      [key],
    );

  await expect(answerWithOptionOf('q2')).rejects.toThrow(/foreign key/);
  await expect(answerWithOptionOf('q1')).resolves.toHaveLength(1);
});
