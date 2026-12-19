import type { HealthResponse } from '@quizgrid/shared';
import express from 'express';
import helmet from 'helmet';
import type { Db } from './db/db.ts';
import { currentUser } from './http/current-user.ts';
import { handleErrors, HttpError } from './http/errors.ts';
import { webApp } from './http/web-app.ts';
import { quizRoutes } from './quiz/quiz.routes.ts';
import { sessionRoutes } from './session/session.routes.ts';
import { topicRoutes } from './topics/topics.routes.ts';

interface Options {
  /** Folder with the built React app */
  webFolder?: string | null;
  /** How many proxies of the hosting are in front of this server */
  proxies?: number;
}

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp(db: Db, { webFolder = null, proxies = 0 }: Options = {}) {
  const app = express();

  // Behind a proxy, all requests seem to come from the proxy. It writes the real address of the
  // visitor into a header, and this number says how far we can trust that header.
  app.set('trust proxy', proxies);
  app.use(helmet()); // security headers, for example: only run scripts from our own address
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
  if (webFolder) app.use(webApp(webFolder));
  app.use(handleErrors);

  return app;
}
