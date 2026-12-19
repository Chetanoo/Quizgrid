import express, { Router } from 'express';
import { join } from 'node:path';
import { HttpError } from './errors.ts';

/** Serves the built React app. Only used online: in development, Vite does this. */
export function webApp(folder: string): Router {
  const router = Router();

  // Vite puts a hash into these names, and a changed file gets a new name.
  // So browsers can keep them for a year and never show an old version.
  router.use('/assets', express.static(join(folder, 'assets'), { immutable: true, maxAge: '1y' }));
  router.use('/assets', () => {
    throw new HttpError(404, 'not_found', 'This file does not exist');
  });

  router.use(express.static(folder, { index: false }));

  // Addresses such as /topics/react exist only in React Router, so all of them get the same page.
  router.get('/{*path}', (_req, res) => {
    res.set('Cache-Control', 'no-cache'); // ask each time, so a new version appears at once
    res.sendFile(join(folder, 'index.html'));
  });

  return router;
}
