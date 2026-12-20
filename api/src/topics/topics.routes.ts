import type { TopicResponse, TopicSummary } from '@quizgrid/shared';
import { Router } from 'express';
import type { Db } from '../db/db.ts';
import { HttpError } from '../http/errors.ts';
import { TEST_LENGTH } from '../quiz/quiz.service.ts';
import { findTopic, findUnfinishedTest, listSections, listTopics } from './topics.repository.ts';

export function topicRoutes(db: Db): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const topics = await listTopics(db);
    const ids = topics.map(({ id }) => id);
    const sections = await listSections(db, ids, res.locals.userId);

    const body: TopicSummary[] = topics.map((topic) => ({
      ...topic,
      sections: sections.get(topic.id) ?? [],
    }));
    res.json(body);
  });

  router.get('/:slug', async (req, res) => {
    const topic = await findTopic(db, req.params.slug);
    if (!topic) throw new HttpError(404, 'topic_not_found', 'This topic does not exist');

    const sections = await listSections(db, [topic.id], res.locals.userId);
    const unfinishedTest = await findUnfinishedTest(db, topic.id, res.locals.userId);
    const body: TopicResponse = {
      ...topic,
      sections: sections.get(topic.id) ?? [],
      testLength: TEST_LENGTH,
      unfinishedTest,
    };
    res.json(body);
  });

  return router;
}
