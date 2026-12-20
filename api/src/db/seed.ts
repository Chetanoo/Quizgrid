import type { QuestionContent, TopicContent } from '../content/types.ts';
import type { Db, Queryable } from './db.ts';

/**
 * Copies a topic from the code into the database. Safe to run again after every change:
 * new questions are added, changed texts are updated, and removed questions are retired.
 * Ids stay the same, so old tests keep their answers.
 */
export async function seedTopic(db: Db, topic: TopicContent): Promise<void> {
  await db.transaction(async (tx) => {
    const topicId = await insertAndGetId(
      tx,
      `insert into topics (slug, name) values ($1, $2)
       on conflict (slug) do update set name = excluded.name
       returning id`,
      [topic.slug, topic.name],
    );

    for (const [index, section] of topic.sections.entries()) {
      const sectionId = await insertAndGetId(
        tx,
        `insert into sections (topic_id, name, description, position, color, guide)
         values ($1, $2, $3, $4, $5, $6)
         on conflict (topic_id, name) do update
           set description = excluded.description,
               position    = excluded.position,
               color       = excluded.color,
               guide       = excluded.guide
         returning id`,
        [
          topicId,
          section.name,
          section.description,
          index + 1,
          section.color,
          section.guide ?? null,
        ],
      );

      for (const question of section.questions) {
        await seedQuestion(tx, sectionId, question);
      }
    }

    const keys = topic.sections.flatMap((section) => section.questions.map(({ key }) => key));
    await tx.query(
      `update questions set retired_at = now()
       where retired_at is null
         and section_id in (select id from sections where topic_id = $1)
         and key <> all($2::text[])`,
      [topicId, keys],
    );
  });
}

async function seedQuestion(tx: Queryable, sectionId: number, question: QuestionContent) {
  const correct = question.options.filter((option) => option.isCorrect);
  if (correct.length !== 1) {
    throw new Error(`${question.key} needs exactly one correct option, found ${correct.length}`);
  }

  const questionId = await insertAndGetId(
    tx,
    `insert into questions (section_id, key, text, code, explanation, guide_heading)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (key) do update
       set section_id    = excluded.section_id,
           text          = excluded.text,
           code          = excluded.code,
           explanation   = excluded.explanation,
           guide_heading = excluded.guide_heading,
           retired_at    = null,
           updated_at    = now()
     returning id`,
    [
      sectionId,
      question.key,
      question.text,
      question.code ?? null,
      question.explanation,
      question.guideHeading ?? null,
    ],
  );

  // Old answers point to these rows. An option can be reworded, but not removed.
  const [existing] = await tx.query<{ count: number }>(
    'select count(*)::int as count from options where question_id = $1',
    [questionId],
  );
  if (existing && existing.count > question.options.length) {
    throw new Error(`${question.key} lost an option. Add it as a question with a new key instead.`);
  }

  // Clear the old mark first: there can never be two correct options, not even for a moment.
  await tx.query('update options set is_correct = false where question_id = $1 and is_correct', [
    questionId,
  ]);

  for (const [index, option] of question.options.entries()) {
    await tx.query(
      `insert into options (question_id, position, text, is_correct) values ($1, $2, $3, $4)
       on conflict (question_id, position) do update
         set text = excluded.text, is_correct = excluded.is_correct`,
      [questionId, index + 1, option.text, option.isCorrect ?? false],
    );
  }
}

async function insertAndGetId(tx: Queryable, sql: string, params: unknown[]): Promise<number> {
  const [row] = await tx.query<{ id: number }>(sql, params);
  if (!row) throw new Error('The insert returned no id');
  return row.id;
}
