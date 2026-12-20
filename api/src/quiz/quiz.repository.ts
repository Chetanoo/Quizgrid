import type {
  FinishTestRequest,
  QuestionSource,
  Solution,
  TestMode,
  TestQuestion,
} from '@quizgrid/shared';
import type { Queryable } from '../db/db.ts';

// Only SQL lives here. Decisions are made in quiz.service.ts.

export async function topicHasSection(db: Queryable, topicId: number, sectionId: number | null) {
  const rows = await db.query(
    `select 1 from topics t
     where t.id = $1
       and ($2::int is null or exists (
         select 1 from sections s where s.id = $2 and s.topic_id = t.id
       ))`,
    [topicId, sectionId],
  );
  return rows.length > 0;
}

export async function pickRandomQuestions(
  db: Queryable,
  filter: {
    userId: number;
    topicId: number;
    sectionId: number | null;
    source: QuestionSource;
    limit: number;
  },
): Promise<number[]> {
  const rows = await db.query<{ id: number }>(
    `select q.id
     from questions q
     join sections s             on s.id = q.section_id
     left join latest_answers la on la.question_id = q.id and la.user_id = $1
     where s.topic_id = $2
       and ($3::int is null or s.id = $3)
       and q.retired_at is null
       and case $4
             when 'fresh'    then la.question_id is null
             when 'mistakes' then la.is_correct = false
             else true
           end
     order by random()
     limit $5`,
    [filter.userId, filter.topicId, filter.sectionId, filter.source, filter.limit],
  );
  return rows.map((row) => row.id);
}

export async function insertTest(
  db: Queryable,
  test: {
    userId: number;
    topicId: number;
    sectionId: number | null;
    mode: TestMode;
    questionIds: number[];
  },
): Promise<string> {
  const [row] = await db.query<{ id: string }>(
    `insert into tests (user_id, topic_id, section_id, mode) values ($1, $2, $3, $4)
     returning id`,
    [test.userId, test.topicId, test.sectionId, test.mode],
  );
  if (!row) throw new Error('The insert returned no id');

  // unnest turns the list into rows, and "with ordinality" numbers them 1, 2, 3...
  await db.query(
    `insert into test_questions (test_id, question_id, position)
     select $1, picked.id, picked.position
     from unnest($2::int[]) with ordinality as picked (id, position)`,
    [row.id, test.questionIds],
  );
  return row.id;
}

export interface TestRow {
  id: string;
  mode: TestMode;
  finished: boolean;
  topic_id: number;
  section: { id: number; name: string } | null;
  topic_slug: string;
  topic_name: string;
}

/** Returns null for a test of another user, as if it did not exist. */
export async function findTest(db: Queryable, testId: string, userId: number) {
  const [test] = await db.query<TestRow>(
    `select t.id, t.mode, t.finished_at is not null as finished,
            t.topic_id, tp.slug as topic_slug, tp.name as topic_name,
            case when s.id is not null
              then json_build_object('id', s.id, 'name', s.name)
            end as section
     from tests t
     join topics tp       on tp.id = t.topic_id
     left join sections s on s.id = t.section_id
     where t.id = $1 and t.user_id = $2`,
    [testId, userId],
  );
  return test ?? null;
}

/** In the database, a question always has its solution. The service decides who may see it. */
export type SolvedQuestion = TestQuestion & { solution: Solution };

export async function listTestQuestions(db: Queryable, testId: string): Promise<SolvedQuestion[]> {
  // Options are shuffled by a hash of the test id and the option id. The order looks random,
  // but it is always the same inside one test, so we don't have to save it.
  return db.query<SolvedQuestion>(
    `select q.id, tq.position, q.text, q.code,
            json_build_object('name', s.name, 'color', s.color, 'position', s.position) as section,
            tq.option_id as "chosenOptionId",
            (select json_build_object('correctOptionId', o.id, 'explanation', q.explanation,
              'guide', case when q.guide_heading is not null
                then json_build_object('sectionId', s.id, 'heading', q.guide_heading)
              end)
             from options o where o.question_id = q.id and o.is_correct) as solution,
            (select json_agg(json_build_object('id', o.id, 'text', o.text)
                             order by md5(tq.test_id::text || o.id::text))
             from options o where o.question_id = q.id) as options
     from test_questions tq
     join questions q on q.id = tq.question_id
     join sections s  on s.id = q.section_id
     where tq.test_id = $1
     order by tq.position`,
    [testId],
  );
}

/** Questions with a wrong answer or no answer, in a new random order. */
export async function listIncorrectQuestions(db: Queryable, testId: string): Promise<number[]> {
  const rows = await db.query<{ id: number }>(
    `select q.id
     from test_questions tq
     join questions q    on q.id = tq.question_id
     left join options o on o.id = tq.option_id
     where tq.test_id = $1
       and q.retired_at is null
       and o.is_correct is not true -- also matches null: no answer
     order by random()`,
    [testId],
  );
  return rows.map((row) => row.id);
}

export async function findAnswer(db: Queryable, testId: string, questionId: number) {
  const [answer] = await db.query<{ option_id: number | null }>(
    'select option_id from test_questions where test_id = $1 and question_id = $2',
    [testId, questionId],
  );
  return answer ?? null;
}

export async function optionBelongsTo(db: Queryable, optionId: number, questionId: number) {
  const rows = await db.query('select 1 from options where id = $1 and question_id = $2', [
    optionId,
    questionId,
  ]);
  return rows.length > 0;
}

/** Saves the answer only if there is none yet. Returns false if another request was faster. */
export async function saveFirstAnswer(
  db: Queryable,
  answer: { testId: string; questionId: number; optionId: number },
) {
  const rows = await db.query(
    `update test_questions set option_id = $3, answered_at = now()
     where test_id = $1 and question_id = $2 and option_id is null
     returning question_id`,
    [answer.testId, answer.questionId, answer.optionId],
  );
  return rows.length > 0;
}

/** Returns false if the test was finished before. Then the first finishing time stays. */
export async function markFinished(db: Queryable, testId: string): Promise<boolean> {
  const rows = await db.query(
    'update tests set finished_at = now() where id = $1 and finished_at is null returning id',
    [testId],
  );
  return rows.length > 0;
}

/**
 * Saves all answers of an exam with one query and returns how many were saved.
 * An answer is skipped if its question is not in the test, or its option is from another question.
 */
export async function saveExamAnswers(
  db: Queryable,
  testId: string,
  answers: FinishTestRequest['answers'],
): Promise<number> {
  // unnest turns the two lists into a table with two columns.
  const rows = await db.query(
    `update test_questions tq
     set option_id = o.id, answered_at = now()
     from unnest($2::int[], $3::int[]) as answer (question_id, option_id)
     join options o on o.id = answer.option_id and o.question_id = answer.question_id
     where tq.test_id = $1 and tq.question_id = answer.question_id
     returning tq.question_id`,
    [testId, answers.map(({ questionId }) => questionId), answers.map(({ optionId }) => optionId)],
  );
  return rows.length;
}
