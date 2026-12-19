import type { ErrorResponse } from '@quizgrid/shared';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { createApp } from '../app.ts';
import { react } from '../content/react.ts';
import type { Db } from '../db/db.ts';
import { seedTopic } from '../db/seed.ts';
import { createTestDb } from '../db/test-db.ts';
import { createPassword, hashPassword } from './secrets.ts';
import { resetPassword } from './session.service.ts';

let db: Db;
let app: ReturnType<typeof createApp>;
let password: string;

beforeAll(async () => {
  db = await createTestDb();
  await seedTopic(db, react);
});

beforeEach(async () => {
  await db.run('truncate users restart identity cascade');
  password = await resetPassword(db, 'Anna');
  app = createApp(db); // a new app also starts with new login attempts
});

afterAll(async () => {
  await db.close();
});

const logIn = (browser: ReturnType<typeof request.agent>, text = password) =>
  browser.post('/api/session').send({ password: text });

/** Moves the end of the session, as if time had passed. */
const daysPass = (days: number) =>
  db.query(`update sessions set expires_at = expires_at - $1 * interval '1 day'`, [days]);

const cookieOf = (response: { headers: unknown }) =>
  (response.headers as { 'set-cookie'?: string[] })['set-cookie']?.[0];

describe('without login', () => {
  test.each([
    ['get', '/api/session'],
    ['get', '/api/topics/react'],
    ['post', '/api/tests'],
    ['get', '/api/tests/00000000-0000-4000-8000-000000000000'],
    ['put', '/api/tests/00000000-0000-4000-8000-000000000000/answers/1'],
    ['post', '/api/tests/00000000-0000-4000-8000-000000000000/finish'],
    ['post', '/api/tests/00000000-0000-4000-8000-000000000000/retry'],
  ] as const)('%s %s is refused', async (method, address) => {
    const response = await request(app)[method](address);

    expect(response.status).toBe(401);
  });

  test('an invented cookie does not help', async () => {
    await request(app).get('/api/session').set('Cookie', 'session=abc').expect(401);
  });
});

describe('login', () => {
  test('the password decides who you are', async () => {
    const annasBrowser = request.agent(app);
    const bensBrowser = request.agent(app);
    const bensPassword = await resetPassword(db, 'Ben');

    await logIn(annasBrowser).expect(204);
    await logIn(bensBrowser, bensPassword).expect(204);

    expect((await annasBrowser.get('/api/session')).body).toEqual({ name: 'Anna' });
    expect((await bensBrowser.get('/api/session')).body).toEqual({ name: 'Ben' });
  });

  test('capital letters, spaces and missing dashes are fine', async () => {
    const typedOnPhone = ` ${password.toUpperCase().replaceAll('-', '')} `;

    await logIn(request.agent(app), typedOnPhone).expect(204);
  });

  test.each(['', 'wrong', '----'])('refuses "%s"', async (text) => {
    await db.query("insert into users (name) values ('No password yet')");

    const response = await logIn(request.agent(app), text);

    expect(response.status).toBe(401);
    expect(cookieOf(response)).toBeUndefined();
  });

  test('scripts in the browser cannot read the cookie', async () => {
    const cookie = cookieOf(await logIn(request.agent(app)));

    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Max-Age=2592000'); // 30 days in seconds
  });

  test('the database knows neither the password nor the token', async () => {
    const cookie = cookieOf(await logIn(request.agent(app)))!;
    const token = /session=([^;]+)/.exec(cookie)![1]!;

    const saved = JSON.stringify([
      await db.query('select * from users'),
      await db.query('select * from sessions'),
    ]);

    expect(saved).not.toContain(password);
    expect(saved).not.toContain(token);
  });

  test('after 10 wrong passwords there is a break, even for the correct one', async () => {
    const browser = request.agent(app);
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      await logIn(browser, 'wrong').expect(401);
    }

    const response = await logIn(browser);

    expect(response.status).toBe(429);
    expect((response.body as ErrorResponse).error.code).toBe('too_many_attempts');
  });

  test('behind a proxy, each visitor has their own attempts', async () => {
    app = createApp(db, { proxies: 1 });
    const attempt = (address: string) =>
      logIn(request.agent(app), 'wrong').set('X-Forwarded-For', address);

    for (let count = 1; count <= 10; count += 1) await attempt('203.0.113.1').expect(401);

    await attempt('203.0.113.1').expect(429);
    await attempt('203.0.113.2').expect(401);
  });
});

describe('session', () => {
  test('ends after 30 days without a visit', async () => {
    const browser = request.agent(app);
    await logIn(browser);

    await daysPass(31);

    await browser.get('/api/session').expect(401);
  });

  test('each visit starts the 30 days again', async () => {
    const browser = request.agent(app);
    await logIn(browser);

    await daysPass(20);
    const visit = await browser.get('/api/session').expect(200);
    expect(cookieOf(visit)).toContain('Max-Age=2592000');
    await daysPass(20);

    await browser.get('/api/session').expect(200);
  });

  test('a second visit on the same day writes nothing', async () => {
    const browser = request.agent(app);
    await logIn(browser);

    expect(cookieOf(await browser.get('/api/session'))).toBeUndefined();
  });

  test('logging out ends it on the server, not only in the browser', async () => {
    const browser = request.agent(app);
    const stolen = cookieOf(await logIn(browser))!;

    await browser.delete('/api/session').expect(204);

    await browser.get('/api/session').expect(401);
    await request(app).get('/api/session').set('Cookie', stolen).expect(401);
  });

  test('a new password logs out all devices and replaces the old password', async () => {
    const browser = request.agent(app);
    await logIn(browser);

    const newPassword = await resetPassword(db, 'Anna');

    await browser.get('/api/session').expect(401);
    await logIn(browser).expect(401);
    await logIn(browser, newPassword).expect(204);
    expect(await db.query('select id from users')).toHaveLength(1);
  });
});

test('passwords are random and easy to type', () => {
  const passwords = Array.from({ length: 100 }, createPassword);

  expect(new Set(passwords).size).toBe(100);
  expect(passwords.every((text) => /^([a-hjkmnp-z2-9]{4}-){3}[a-hjkmnp-z2-9]{4}$/.test(text))).toBe(
    true,
  );
  expect(hashPassword('AB CD')).toBe(hashPassword('ab-cd'));
});
