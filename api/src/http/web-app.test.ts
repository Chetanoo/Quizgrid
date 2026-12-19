import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { createApp } from '../app.ts';
import type { Db } from '../db/db.ts';

// Serving files needs no database.
const noDb = {} as Db;
let folder: string;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'quizgrid-'));
  await mkdir(join(folder, 'assets'));
  await writeFile(join(folder, 'index.html'), '<title>Quizgrid</title>');
  await writeFile(join(folder, 'assets', 'index-abc123.js'), 'run()');
  app = createApp(noDb, { webFolder: folder });
});

afterAll(() => rm(folder, { recursive: true }));

test.each(['/', '/topics/react', '/tests/123?q=4'])('%s opens the React app', async (address) => {
  const response = await request(app).get(address);

  expect(response.status).toBe(200);
  expect(response.text).toContain('Quizgrid');
  expect(response.headers['cache-control']).toBe('no-cache');
});

test('browsers keep scripts for a year', async () => {
  const response = await request(app).get('/assets/index-abc123.js').expect(200);

  expect(response.headers['cache-control']).toBe('public, max-age=31536000, immutable');
});

test('a missing script is a 404, not the page', async () => {
  await request(app).get('/assets/index-old.js').expect(404);
});

test('an unknown API address does not open the page', async () => {
  const response = await request(app).get('/api/health/nothing');

  expect(response.text).not.toContain('Quizgrid');
});

test('sends security headers', async () => {
  const response = await request(app).get('/');

  expect(response.headers['content-security-policy']).toContain("script-src 'self'");
  expect(response.headers['x-powered-by']).toBeUndefined();
});
