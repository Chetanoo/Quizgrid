import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, test } from 'vitest';
import { makeExam, server, serveTest } from '../test/fake-api.ts';
import { renderApp } from '../test/render-app.tsx';

const option = (name: string) => screen.findByRole('button', { name: new RegExp(name) });
const button = (name: string) => screen.findByRole('button', { name });
const link = (name: string) => screen.findByRole('link', { name });
const heading = (name: string) => screen.findByRole('heading', { name });

/** Opens the question before sending, and presses the button inside it. */
async function finishExam({ user }: ReturnType<typeof renderApp>) {
  await user.click(await button('Finish exam'));
  const dialog = await screen.findByRole('dialog', { name: 'Finish the exam?' });
  await user.click(within(dialog).getByRole('button', { name: 'Finish exam' }));
}

test('an exam from the first answer to the results', async () => {
  const requests = serveTest(makeExam());
  const app = renderApp('/tests/test-1?q=1');
  const { user, address } = app;

  // Selecting shows no result, and the answer can be changed
  await user.click(await option('wrong one 1'));
  expect(screen.getByText(/2 questions need an answer/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Check answer' })).not.toBeInTheDocument();
  await user.click(await option('right one 1'));
  expect(await option('right one 1')).toHaveAttribute('aria-pressed', 'true');
  expect(await option('wrong one 1')).toHaveAttribute('aria-pressed', 'false');

  await user.click(await link('Next'));
  await user.click(await option('wrong one 2'));
  expect(await link('Question 1, answered')).toBeInTheDocument();
  expect(requests).toEqual([]);

  await finishExam(app);

  expect(await heading('1 of 3 correct')).toBeInTheDocument();
  expect(address()).toBe('/tests/test-1');
  expect(requests).toEqual(['finish 1: 12 2: 21']);
  expect(localStorage.getItem('quizgrid-exam-answers')).not.toContain('test-1');
});

test('the answers are still there after a refresh', async () => {
  serveTest(makeExam());
  const { user } = renderApp('/tests/test-1?q=1');
  await user.click(await option('right one 1'));

  cleanup();
  renderApp('/tests/test-1?q=1');

  expect(await option('right one 1')).toHaveAttribute('aria-pressed', 'true');
  expect(localStorage.getItem('quizgrid-exam-answers')).toContain('test-1');
});

test('the dialog warns about open questions, and the exam can go on', async () => {
  const requests = serveTest(makeExam());
  const { user } = renderApp('/tests/test-1?q=1');
  await user.click(await option('right one 1'));

  await user.click(await button('Finish exam'));
  expect(await screen.findByText(/2 questions have no answer/)).toBeInTheDocument();
  await user.click(await button('Keep going'));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(requests).toEqual([]);
});

test('when sending fails, the answers stay and can be sent again', async () => {
  serveTest(makeExam());
  server.use(http.post('/api/tests/:testId/finish', () => HttpResponse.error()));
  const app = renderApp('/tests/test-1?q=1');
  await app.user.click(await option('right one 1'));
  await finishExam(app);
  expect(await screen.findByText(/Not sent yet/)).toBeInTheDocument();

  server.resetHandlers();
  const requests = serveTest(makeExam());
  await app.user.click(await button('Try again'));

  expect(await heading('1 of 3 correct')).toBeInTheDocument();
  await waitFor(() => expect(requests).toEqual(['finish 1: 12']));
});
