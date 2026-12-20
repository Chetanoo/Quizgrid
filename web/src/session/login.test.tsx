import type { LoginRequest } from '@quizgrid/shared';
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, test } from 'vitest';
import { makeExam, makeTest, server, serveTest } from '../test/fake-api.ts';
import { renderApp } from '../test/render-app.tsx';

const refuse = (message = 'Please log in', status = 401) =>
  HttpResponse.json({ error: { code: 'refused', message } }, { status });

/** The API refuses everything until the correct password arrives. */
function serveLoggedOut() {
  server.use(
    http.post<never, LoginRequest>('/api/session', async ({ request }) => {
      const { password } = await request.json();
      if (password !== 'k7mf-2qxp') return refuse('This password is not correct');

      server.resetHandlers();
      serveTest(makeTest());
      return new HttpResponse(null, { status: 204 });
    }),
    http.all('/api/*', () => refuse()), // the first handler that fits wins, so this one is last
  );
}

async function logIn({ user }: ReturnType<typeof renderApp>, password: string) {
  const input = await screen.findByLabelText('Password');
  await user.clear(input);
  await user.type(input, password);
  await user.click(screen.getByRole('button', { name: 'Open the quiz' }));
}

test('asks for the password and then shows the page that was opened', async () => {
  serveLoggedOut();
  const app = renderApp('/tests/test-1?q=2');

  await logIn(app, 'wrong');
  expect(await screen.findByText('This password is not correct.')).toBeInTheDocument();
  await logIn(app, 'k7mf-2qxp');

  expect(await screen.findByRole('heading', { name: 'What is a key?' })).toBeInTheDocument();
  expect(app.address()).toBe('/tests/test-1?q=2');
});

test('a visitor without a login never sees the home page, not even for a moment', async () => {
  serveLoggedOut();
  const titles: (string | null)[] = [];
  const observer = new MutationObserver(() => {
    titles.push(...screen.queryAllByRole('heading').map((heading) => heading.textContent));
  });
  observer.observe(document.body, { childList: true, subtree: true });

  renderApp('/');
  await screen.findByLabelText('Password');
  observer.disconnect();

  expect(new Set(titles)).toEqual(new Set(['Quizgrid']));
});

test('a login that ends during an exam loses no answers', async () => {
  serveTest(makeExam());
  const app = renderApp('/tests/test-1?q=1');
  await app.user.click(await screen.findByRole('button', { name: /right one 1/ }));

  serveLoggedOut();
  await app.user.click(screen.getByRole('button', { name: 'Finish exam' }));
  await app.user.click(screen.getAllByRole('button', { name: 'Finish exam' }).at(-1)!);
  await screen.findByLabelText('Password');

  server.resetHandlers();
  serveTest(makeExam());
  server.use(http.post('/api/session', () => new HttpResponse(null, { status: 204 })));
  await logIn(app, 'k7mf-2qxp');

  expect(await screen.findByRole('button', { name: /right one 1/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('another user on the same device does not see the old test', async () => {
  serveTest(makeTest());
  const app = renderApp('/tests/test-1?q=1');
  await app.user.click(await screen.findByRole('button', { name: /right one 1/ }));

  // The login ends, and somebody else logs in. For this user, the test does not exist.
  serveLoggedOut();
  await app.user.click(screen.getByRole('button', { name: 'Check answer' }));
  await screen.findByLabelText('Password');
  server.resetHandlers();
  server.use(
    http.post('/api/session', () => new HttpResponse(null, { status: 204 })),
    http.get('/api/tests/:testId', () => refuse('This test does not exist', 404)),
  );
  await logIn(app, 'other-password');

  expect(await screen.findByText('This test does not exist')).toBeInTheDocument();
});

test('the home page shows who is logged in, and logging out asks for the password', async () => {
  server.use(http.delete('/api/session', () => new HttpResponse(null, { status: 204 })));
  const { user } = renderApp('/');
  expect(await screen.findByText('Anna')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Log out' }));

  expect(await screen.findByLabelText('Password')).toBeInTheDocument();
  expect(screen.queryByText('Anna')).not.toBeInTheDocument();
});

test('too many attempts and a missing connection are explained', async () => {
  serveLoggedOut();
  const app = renderApp('/');

  server.use(http.post('/api/session', () => refuse('Too many attempts', 429)));
  await logIn(app, 'wrong');
  expect(await screen.findByText('Too many attempts.')).toBeInTheDocument();

  server.use(http.post('/api/session', () => HttpResponse.error()));
  await logIn(app, 'wrong');
  expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument();
});
