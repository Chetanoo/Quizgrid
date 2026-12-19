import type { SectionSummary } from '@quizgrid/shared';
import type { Queryable } from '../db/db.ts';

export async function findTopic(db: Queryable, slug: string) {
  const [topic] = await db.query<{ id: number; slug: string; name: string }>(
    'select id, slug, name from topics where slug = $1',
    [slug],
  );
  return topic ?? null;
}

export function listSections(
  db: Queryable,
  topicId: number,
  userId: number,
): Promise<SectionSummary[]> {
  return db.query<SectionSummary>(
    `select s.id, s.name, s.description, s.color,
            count(q.id)::int                                          as total,
            count(q.id) filter (where la.question_id is null)::int    as fresh,
            count(q.id) filter (where la.is_correct = false)::int     as mistakes
     from sections s
     left join questions q       on q.section_id = s.id and q.retired_at is null
     left join latest_answers la on la.question_id = q.id and la.user_id = $2
     where s.topic_id = $1
     group by s.id
     order by s.position`,
    [topicId, userId],
  );
}
