import type { TopicResponse } from '@quizgrid/shared';
import { Router } from 'express';
import type { Db } from '../db/db.ts';
import { HttpError } from '../http/errors.ts';
import { findTopic, listSections } from './topics.repository.ts';

export function topicRoutes(db: Db): Router {
  const router = Router();

  router.get('/:slug', async (req, res) => {
    const topic = await findTopic(db, req.params.slug);
    if (!topic) throw new HttpError(404, 'topic_not_found', 'This topic does not exist');

    const sections = await listSections(db, topic.id, res.locals.userId);
    const body: TopicResponse = { ...topic, sections };
    res.json(body);
  });

  return router;
}
