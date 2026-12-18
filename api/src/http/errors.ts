import type { ErrorResponse } from '@quizgrid/shared';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

/** An expected problem that the client should hear about. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** The only place that turns errors into replies. Express sends every thrown error here. */
export const handleErrors: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const { status, code, message } = toHttpError(error);
  const body: ErrorResponse = { error: { code, message } };
  res.status(status).json(body);
};

function toHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;

  if (error instanceof ZodError) {
    const [issue] = error.issues;
    const field = issue?.path.join('.');
    return new HttpError(400, 'bad_request', `${field ? `${field}: ` : ''}${issue?.message}`);
  }

  // express.json() could not read the body.
  if (error instanceof SyntaxError && 'body' in error) {
    return new HttpError(400, 'bad_request', 'The body is not valid JSON');
  }

  // Anything else is a bug. Details go to our log, never to the client.
  console.error(error);
  return new HttpError(500, 'internal', 'Something went wrong on the server');
}
