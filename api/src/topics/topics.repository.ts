import type { GuideSection, SectionSummary, UnfinishedTest } from '@quizgrid/shared';
import type { Queryable } from '../db/db.ts';

export async function findTopic(db: Queryable, slug: string) {
  const [topic] = await db.query<{ id: number; slug: string; name: string }>(
    'select id, slug, name from topics where slug = $1',
    [slug],
  );
  return topic ?? null;
}

export function listTopics(db: Queryable) {
  return db.query<{ id: number; slug: string; name: string }>(
    'select id, slug, name from topics order by id',
  );
}

/** The sections of some topics, with one query for all of them. */
export async function listSections(
  db: Queryable,
  topicIds: number[],
  userId: number,
): Promise<Map<number, SectionSummary[]>> {
  const rows = await db.query<SectionSummary & { topic_id: number }>(
    `select s.topic_id, s.id, s.name, s.description, s.color,
            s.guide is not null                                       as "hasGuide",
            count(q.id)::int                                          as total,
            count(q.id) filter (where la.question_id is null)::int    as fresh,
            count(q.id) filter (where la.is_correct = false)::int     as mistakes
     from sections s
     left join questions q       on q.section_id = s.id and q.retired_at is null
     left join latest_answers la on la.question_id = q.id and la.user_id = $2
     where s.topic_id = any($1)
     group by s.id
     order by s.position`,
    [topicIds, userId],
  );

  const byTopic = new Map<number, SectionSummary[]>(topicIds.map((id) => [id, []]));
  for (const { topic_id, ...section } of rows) byTopic.get(topic_id)?.push(section);
  return byTopic;
}

export function listGuides(db: Queryable, topicId: number) {
  return db.query<GuideSection>(
    `select id, name, color from sections
     where topic_id = $1 and guide is not null
     order by position`,
    [topicId],
  );
}

export async function findGuideText(db: Queryable, sectionId: number) {
  const [section] = await db.query<{ guide: string | null }>(
    'select guide from sections where id = $1',
    [sectionId],
  );
  return section?.guide ?? null;
}

/**
 * Looks only at the newest test. Starting a new one means that the user gave up the old one,
 * so old unfinished tests never come back.
 */
export async function findUnfinishedTest(db: Queryable, topicId: number, userId: number) {
  const [test] = await db.query<UnfinishedTest>(
    `select t.id, t.mode,
            case when s.id is not null
              then json_build_object('name', s.name, 'color', s.color)
            end                         as section,
            count(tq.option_id)::int    as answered, -- count(column) skips null
            count(*)::int               as total
     from (
       select * from tests
       where topic_id = $1 and user_id = $2
       order by started_at desc
       limit 1
     ) t
     join test_questions tq on tq.test_id = t.id
     left join sections s   on s.id = t.section_id
     where t.finished_at is null
     group by t.id, t.mode, s.id`,
    [topicId, userId],
  );
  return test ?? null;
}
