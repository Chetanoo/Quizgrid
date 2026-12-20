import type { StartTestRequest, TopicResponse } from '@quizgrid/shared';
import { cleanup, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test } from 'vitest';
import { useExamAnswersStore } from '../quiz/exam-answers.ts';
import { makeExam, makeTest, server, serveTest, topic } from '../test/fake-api.ts';
import { renderApp } from '../test/render-app.tsx';

test('from the home page to the first question', async () => {
  const bodies: StartTestRequest[] = [];
  server.use(
    http.post<never, StartTestRequest>('/api/tests', async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json(makeTest(), { status: 201 });
    }),
  );
  const { user, address } = renderApp('/');
  expect(await screen.findByText('23 of 30 questions correct')).toBeInTheDocument();
  expect(screen.getByText('0 of 15 questions correct')).toBeInTheDocument();

  await user.click(screen.getByRole('link', { name: /React/ }));
  await user.click(await screen.findByRole('radio', { name: /Fresh/ }));
  await user.click(screen.getByRole('button', { name: /Start practice.*Junior, 5 questions/ }));

  expect(await screen.findByRole('heading', { name: 'What does useState return?' })).toBeVisible();
  expect(address()).toBe('/tests/test-1?q=1');
  expect(bodies).toEqual([{ topicId: 1, sectionId: 1, source: 'fresh', mode: 'practice' }]);
});

test('progress counts only correct answers', async () => {
  renderApp('/topics/react');

  const summary = within(await screen.findByRole('list', { name: 'Your progress' }));
  expect(summary.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    '23 of 30 correct',
    '2 to retry',
    '5 fresh',
  ]);
  expect(screen.getByRole('radio', { name: /Junior.*8 of 15 correct/ })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /Mix.*23 of 30 correct/ })).toBeInTheDocument();
});

test('starts an exam when this mode is selected', async () => {
  const bodies: StartTestRequest[] = [];
  server.use(
    http.post<never, StartTestRequest>('/api/tests', async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json(makeExam(), { status: 201 });
    }),
  );
  const { user } = renderApp('/topics/react');

  await user.click(await screen.findByRole('radio', { name: /Exam/ }));
  await user.click(screen.getByRole('button', { name: /Start exam.*Junior, 15 questions/ }));

  expect(await screen.findByRole('button', { name: 'Finish exam' })).toBeInTheDocument();
  expect(bodies).toMatchObject([{ mode: 'exam' }]);
});

test('the selection is in the address, so it survives a refresh', async () => {
  const { user, address } = renderApp('/topics/react');
  await user.click(await screen.findByRole('radio', { name: /Mix/ }));
  expect(address()).toBe('/topics/react?section=mix');

  cleanup();
  renderApp(address());

  expect(await screen.findByRole('radio', { name: /Mix/ })).toBeChecked();
  expect(screen.getByRole('button', { name: /Start practice.*Mix, 20 questions/ })).toBeEnabled();
});

test('an unknown selection in the address falls back to the first section', async () => {
  renderApp('/topics/react?section=999&source=easy');

  expect(
    await screen.findByRole('button', { name: /Start practice.*Junior, 15 questions/ }),
  ).toBeEnabled();
});

test('without matching questions there is an explanation instead of a start button', async () => {
  renderApp('/topics/react?section=2&source=mistakes');

  expect(await screen.findByText(/No mistakes to retry in Mid/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Start/ })).not.toBeInTheDocument();
});

test('an unknown topic says so', async () => {
  server.use(
    http.get('/api/topics/cooking', () =>
      HttpResponse.json(
        { error: { code: 'topic_not_found', message: 'This topic does not exist' } },
        { status: 404 },
      ),
    ),
  );
  renderApp('/topics/cooking');

  expect(await screen.findByText('This topic does not exist')).toBeInTheDocument();
});

test('after a failed load, the user can try again', async () => {
  server.use(http.get('/api/topics/react', () => HttpResponse.error()));
  const { user } = renderApp('/topics/react');
  const button = await screen.findByRole('button', { name: 'Try again' });

  server.resetHandlers();
  await user.click(button);

  expect(await screen.findByRole('heading', { name: 'React' })).toBeInTheDocument();
});

describe('continue', () => {
  const serveUnfinished = (unfinishedTest: TopicResponse['unfinishedTest']) =>
    server.use(
      http.get('/api/topics/react', () => HttpResponse.json({ ...topic, unfinishedTest })),
    );
  const section = { name: 'Junior', color: 'blue' };

  test('a practice goes on at the first open question', async () => {
    const quiz = makeTest();
    quiz.questions[0]!.chosenOptionId = 12;
    serveTest(quiz);
    serveUnfinished({ id: 'test-1', mode: 'practice', section, answered: 1, total: 3 });
    const { user, address } = renderApp('/topics/react');

    await user.click(
      await screen.findByRole('link', { name: /Unfinished practice.*Junior, 1 of 3 answered/ }),
    );

    expect(await screen.findByRole('heading', { name: 'What is a key?' })).toBeInTheDocument();
    expect(address()).toBe('/tests/test-1?q=2');
  });

  test('an exam uses the answers on this device', async () => {
    useExamAnswersStore.getState().select('test-1', 1, 12);
    useExamAnswersStore.getState().select('test-1', 2, 21);
    serveTest(makeExam());
    serveUnfinished({ id: 'test-1', mode: 'exam', section: null, answered: 0, total: 3 });
    const { user } = renderApp('/topics/react');

    await user.click(
      await screen.findByRole('link', { name: /Unfinished exam.*Mix, 2 of 3 answered/ }),
    );

    expect(await screen.findByRole('heading', { name: 'What is a ref?' })).toBeInTheDocument();
  });

  test('a test without answers is not offered', async () => {
    serveUnfinished({ id: 'test-1', mode: 'exam', section, answered: 0, total: 3 });
    renderApp('/topics/react');

    expect(await screen.findByRole('button', { name: /Start/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Unfinished/ })).not.toBeInTheDocument();
  });
});
