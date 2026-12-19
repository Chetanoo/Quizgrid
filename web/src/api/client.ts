import type { ErrorResponse } from '@quizgrid/shared';

/** The server answered, but with an error. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** The only place that calls fetch. */
export async function request<Reply>(method: string, path: string, body?: unknown): Promise<Reply> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? null : JSON.stringify(body),
  });

  if (!response.ok) throw new ApiError(response.status, await readErrorMessage(response));
  if (response.status === 204) return undefined as Reply;
  return (await response.json()) as Reply;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ErrorResponse;
    return body.error.message;
  } catch {
    // Not our API, for example a proxy while the server is down.
    return 'The server is not answering';
  }
}
