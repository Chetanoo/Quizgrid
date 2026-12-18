import type { RequestHandler } from 'express';
import type { Db } from '../db/db.ts';
import { HttpError } from './errors.ts';

declare global {
  // Express offers this namespace for adding your own fields to res.locals.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Locals {
      userId: number;
    }
  }
}

/**
 * Finds out who is asking and stores the id in res.locals.userId.
 * TEMPORARY: everyone is the first user until login exists. Don't put the app online before that.
 */
export function currentUser(db: Db): RequestHandler {
  return async (_req, res, next) => {
    const [user] = await db.query<{ id: number }>('select id from users order by id limit 1');
    if (!user) throw new HttpError(401, 'no_user', 'There is no user yet. Run: npm run db:setup');

    res.locals.userId = user.id;
    next();
  };
}
