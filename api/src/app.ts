import type { HealthResponse } from '@quizgrid/shared';
import express from 'express';
import type { Db } from './db/db.ts';
import { currentUser } from './http/current-user.ts';
import { handleErrors, HttpError } from './http/errors.ts';
import { quizRoutes } from './quiz/quiz.routes.ts';
import { sessionRoutes } from './session/session.routes.ts';
import { topicRoutes } from './topics/topics.routes.ts';

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp(db: Db) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    const body: HealthResponse = { status: 'ok' };
    res.json(body);
  });

  app.use('/api/session', sessionRoutes(db));

  // Everything below needs a user.
  app.use('/api', currentUser(db));
  app.use('/api/topics', topicRoutes(db));
  app.use('/api/tests', quizRoutes(db));

  app.use('/api', () => {
    throw new HttpError(404, 'not_found', 'This address does not exist');
  });
  app.use(handleErrors);

  return app;
}
