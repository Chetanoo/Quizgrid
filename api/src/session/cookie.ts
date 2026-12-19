import { parseCookie } from 'cookie';
import type { CookieOptions, Request, Response } from 'express';

const name = 'session';

const options: CookieOptions = {
  httpOnly: true, // JavaScript can't read it, so a script from a stranger can't steal it
  sameSite: 'lax', // other websites can't send requests in the name of the user
  secure: process.env.NODE_ENV === 'production', // only over https, except on localhost
  path: '/',
};

const thirtyDays = 30 * 24 * 60 * 60 * 1000;

export function readToken(req: Request): string | null {
  return parseCookie(req.headers.cookie ?? '')[name] ?? null;
}

export function setToken(res: Response, token: string): void {
  res.cookie(name, token, { ...options, maxAge: thirtyDays });
}

export function clearToken(res: Response): void {
  res.clearCookie(name, options);
}
