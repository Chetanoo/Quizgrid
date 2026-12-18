import type { HealthResponse } from '@quizgrid/shared';
import express from 'express';

// Builds the app without starting it, so tests can use it without opening a port.
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    const body: HealthResponse = { status: 'ok' };
    res.json(body);
  });

  return app;
}
