import type { RequestHandler } from 'express';
import type { Db } from '../db/db.ts';
import { readToken, setToken } from '../session/cookie.ts';
import { checkToken } from '../session/session.service.ts';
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

/** Finds out who is asking and stores the id in res.locals.userId. Nobody else gets through. */
export function currentUser(db: Db): RequestHandler {
  return async (req, res, next) => {
    const token = readToken(req);
    const session = token && (await checkToken(db, token));
    if (!session) throw new HttpError(401, 'not_logged_in', 'Please log in');

    if (session.extended) setToken(res, token); // the cookie gets 30 new days as well
    res.locals.userId = session.userId;
    next();
  };
}
