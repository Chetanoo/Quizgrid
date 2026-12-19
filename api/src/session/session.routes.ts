import type { SessionResponse } from '@quizgrid/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import type { Db } from '../db/db.ts';
import { currentUser } from '../http/current-user.ts';
import { HttpError } from '../http/errors.ts';
import { clearToken, readToken, setToken } from './cookie.ts';
import { findUserName } from './session.repository.ts';
import { logIn, logOut } from './session.service.ts';

const loginBody = z.object({ password: z.string().max(200) });

export function sessionRoutes(db: Db): Router {
  const router = Router();

  // 10 wrong passwords, then a break of 15 minutes for this address.
  const limitAttempts = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    handler: () => {
      throw new HttpError(429, 'too_many_attempts', 'Too many attempts. Try again in 15 minutes');
    },
  });

  router.post('/', limitAttempts, async (req, res) => {
    const { password } = loginBody.parse(req.body);
    setToken(res, await logIn(db, password));
    res.status(204).end();
  });

  router.get('/', currentUser(db), async (_req, res) => {
    const body: SessionResponse = { name: (await findUserName(db, res.locals.userId)) ?? '' };
    res.json(body);
  });

  router.delete('/', async (req, res) => {
    const token = readToken(req);
    if (token) await logOut(db, token);
    clearToken(res);
    res.status(204).end();
  });

  return router;
}
