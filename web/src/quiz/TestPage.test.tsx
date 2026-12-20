import type { TestResponse } from '@quizgrid/shared';
import type { UserEvent } from '@testing-library/user-event';
import { act, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { makeExam, makeTest, server, serveTest } from '../test/fake-api.ts';
import { renderApp } from '../test/render-app.tsx';

const option = (name: string) => screen.findByRole('button', { name: new RegExp(name) });
const button = (name: string | RegExp) => screen.findByRole('button', { name });
const link = (name: string | RegExp) => screen.findByRole('link', { name });
const heading = (name: string | RegExp) => screen.findByRole('heading', { name });

async function answerWith(user: UserEvent, name: string) {
  await user.click(await option(name));
  await user.click(await button('Check answer'));
}

test('practice from the first answer to the review', async () => {
  const requests = serveTest(makeTest());
  const { user, address } = renderApp('/tests/test-1?q=1');

  // A correct answer
  await answerWith(user, 'right one 1');
  expect(await heading('Correct')).toBeInTheDocument();
  expect(screen.getByText('Your answer, correct')).toBeInTheDocument();
  expect(screen.getByText('reason 1')).toBeInTheDocument();

  // A wrong answer shows both: mine and the correct one
  await user.click(await link('Next question'));
  await answerWith(user, 'wrong one 2');
  expect(await heading('Not quite. The answer is B.')).toBeInTheDocument();
  expect(await option('Your answer.*wrong one 2')).toBeInTheDocument();
  expect(await option('Correct answer.*right one 2')).toBeInTheDocument();

  // The last question is skipped
  await user.click(await link('Next question'));
  await user.click(await button('Finish with 1 unanswered'));

  expect(await heading('1 of 3 correct')).toBeInTheDocument();
  expect(address()).toBe('/tests/test-1');
  expect(requests).toEqual(['answer 1: 12', 'answer 2: 21', 'finish']);

  // A skipped question is not called incorrect
  expect(await link('Question 2, incorrect')).toBeInTheDocument();
  expect(await link('Question 3, skipped')).toBeInTheDocument();
  expect(await button('Retry 1 incorrect and 1 skipped')).toBeInTheDocument();
  await user.click(await button('Incorrect 1'));
  expect(screen.queryByRole('link', { name: /What is a ref/ })).toBeNull();

  // Only the skipped one, then open it
  await user.click(await button('Skipped 1'));
  expect(screen.queryByRole('link', { name: /What is a key/ })).toBeNull();
  await user.click(await link(/What is a ref/));
  expect(await heading('Why B is correct')).toBeInTheDocument();
  expect(screen.getByText('You skipped this question.')).toBeInTheDocument();

  // An answered one has no such message
  await user.click(await link('Question 2, incorrect'));
  expect(await heading('What is a key?')).toBeInTheDocument();
  expect(screen.queryByText('You skipped this question.')).not.toBeInTheDocument();
});

test('the explanation links to the guide, in a new tab while the test runs', async () => {
  serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=1');
  expect(screen.queryByRole('link', { name: /Read more/ })).not.toBeInTheDocument();

  await answerWith(user, 'wrong one 1');
  const guideLink = await link('Read more: Keys in lists');
  expect(guideLink).toHaveAttribute('href', '/topics/react/guides/1#keys-in-lists');
  expect(guideLink).toHaveAttribute('target', '_blank');

  // No guide, no link
  await user.click(await link('Next question'));
  await answerWith(user, 'wrong one 2');
  await heading(/Not quite/);
  expect(screen.queryByRole('link', { name: /Read more/ })).not.toBeInTheDocument();
});

test('from the review to the guide and back', async () => {
  serveTest(makeTest({ result: { correct: 0, total: 3, sections: [] } }));
  const { user, address, goBack } = renderApp('/tests/test-1?q=1');

  await user.click(await link('Read more: Keys in lists'));
  expect(await heading('Keys in lists')).toBeInTheDocument();
  expect(address()).toBe('/topics/react/guides/1');

  await goBack();
  expect(await heading('What does useState return?')).toBeInTheDocument();
});

test('selecting an option does not count until it is checked', async () => {
  const requests = serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=1');
  expect(await button('Check answer')).toBeDisabled();

  await user.click(await option('wrong one 1'));
  await user.click(await option('right one 1'));
  expect(await option('wrong one 1')).toHaveAttribute('aria-pressed', 'false');
  expect(await option('right one 1')).toHaveAttribute('aria-pressed', 'true');
  expect(requests).toEqual([]);

  await user.click(await button('Check answer'));
  expect(await heading('Correct')).toBeInTheDocument();
  expect(requests).toEqual(['answer 1: 12']);
});

test('a checked answer is final', async () => {
  const requests = serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=1');

  await answerWith(user, 'wrong one 1');
  await heading(/Not quite/);
  await user.click(await option('right one 1'));

  expect(await option('Your answer.*wrong one 1')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Check answer' })).not.toBeInTheDocument();
  expect(requests).toEqual(['answer 1: 11']);
});

test('the next question starts without a selected option', async () => {
  serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=1');

  await user.click(await option('right one 1'));
  await user.click(await link('Skip for now'));

  expect(await heading('What is a key?')).toBeInTheDocument();
  expect(await button('Check answer')).toBeDisabled();
});

test('the squares show the status and open any question', async () => {
  serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=1');
  await answerWith(user, 'right one 1');

  const squares = within(await screen.findByRole('navigation', { name: 'Questions' }));
  expect(await squares.findByRole('link', { name: 'Question 1, correct' })).toBeInTheDocument();
  await user.click(squares.getByRole('link', { name: 'Question 3, not answered' }));

  expect(await heading('What is a ref?')).toHaveFocus();
});

test('skipped questions come back after the last one', async () => {
  serveTest(makeTest());
  const { user } = renderApp('/tests/test-1?q=2');

  await user.click(await link('Skip for now'));
  await answerWith(user, 'right one 3');
  await user.click(await link('Next question'));

  expect(await heading('What does useState return?')).toBeInTheDocument();
});

test('without a question in the address, the first open one is shown', async () => {
  const quiz = makeTest();
  quiz.questions[0]!.chosenOptionId = 12;
  serveTest(quiz);
  const { address } = renderApp('/tests/test-1');

  expect(await heading('What is a key?')).toBeInTheDocument();
  expect(address()).toBe('/tests/test-1?q=2');
});

test('finish waits until a slow answer is saved', async () => {
  const requests = serveTest(makeTest());
  server.use(
    http.put('/api/tests/:testId/answers/:questionId', async () => {
      requests.push('answer arrives');
      await delay(100);
      requests.push('answer saved');
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const { user } = renderApp('/tests/test-1?q=3');

  await answerWith(user, 'right one 3');
  await user.click(await button('Finish with 2 unanswered'));

  await heading(/of 3 correct/);
  expect(requests).toEqual(['answer arrives', 'answer saved', 'finish']);
});

test('an answer that could not be saved opens the question again', async () => {
  serveTest(makeTest());
  let attempts = 0;
  server.use(
    http.put('/api/tests/:testId/answers/:questionId', () => {
      attempts += 1;
      return new HttpResponse(null, { status: 500 });
    }),
  );
  const { user } = renderApp('/tests/test-1?q=1');
  const firstOption = await option('right one 1');

  // From here on, the whole server is down.
  server.use(http.get('/api/tests/:testId', () => HttpResponse.error()));
  await user.click(firstOption);
  await user.click(await button('Check answer'));

  expect(await screen.findByText(/Your answer to question 1 was not saved/)).toBeInTheDocument();
  expect(attempts).toBe(4); // once, and then 3 more times
  expect(screen.queryByText('Your answer, correct')).not.toBeInTheDocument();

  // The server works again
  server.resetHandlers();
  const requests = serveTest(makeTest());
  await user.click(await button('Check answer')); // the option is still selected

  expect(await screen.findByText('Your answer, correct')).toBeInTheDocument();
  await waitFor(() => expect(requests).toEqual(['answer 1: 12']));
  expect(screen.queryByText(/was not saved/)).not.toBeInTheDocument();
});

test('without skipped questions, the results do not mention them', async () => {
  const quiz = makeTest({ result: { correct: 1, total: 3, sections: [] } });
  quiz.questions.forEach((question, index) => {
    question.chosenOptionId = [12, 21, 31][index]!;
  });
  serveTest(quiz);
  renderApp('/tests/test-1');

  expect(await button('Retry 2 incorrect')).toBeInTheDocument();
  expect(await button('Incorrect 2')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Skipped/ })).not.toBeInTheDocument();
});

test('retry starts a new test with the incorrect and skipped questions', async () => {
  serveTest(makeTest({ result: { correct: 0, total: 3, sections: [] } }));
  server.use(
    http.post('/api/tests/test-1/retry', () =>
      HttpResponse.json(makeTest({ id: 'test-2' }), { status: 201 }),
    ),
  );
  const { user, address } = renderApp('/tests/test-1');

  await user.click(await button('Retry 3 skipped'));

  expect(await link('Skip for now')).toBeInTheDocument();
  expect(address()).toBe('/tests/test-2?q=1');
});

describe('leaving a running test', () => {
  // Comes from the topic page, so there is a page to go back to.
  async function openTest(quiz: TestResponse) {
    serveTest(quiz);
    server.use(http.post('/api/tests', () => HttpResponse.json(quiz, { status: 201 })));
    const app = renderApp('/topics/react');
    await app.user.click(await screen.findByRole('button', { name: /^Start/ }));
    await option('right one 1');
    return app;
  }

  test('asks first, and Stay keeps the test as it was', async () => {
    const { user, address } = await openTest(makeTest());
    await answerWith(user, 'right one 1');

    await user.click(await link('Leave'));
    expect(await screen.findByRole('dialog', { name: 'Leave this test?' })).toBeInTheDocument();
    await user.click(await button('Stay'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(address()).toBe('/tests/test-1?q=1');
    expect(screen.getByText('Your answer, correct')).toBeInTheDocument();
  });

  test('the Back button or a swipe asks as well', async () => {
    const { user, address, goBack } = await openTest(makeTest());
    await answerWith(user, 'right one 1');

    await goBack();
    expect(await screen.findByRole('dialog', { name: 'Leave this test?' })).toBeInTheDocument();
    expect(address()).toBe('/tests/test-1?q=1');
    await user.click(await button('Leave'));

    expect(await heading('React')).toBeInTheDocument();
    expect(address()).toBe('/topics/react');
  });

  test('an exam asks too', async () => {
    const { user } = await openTest(makeExam());
    await user.click(await option('right one 1'));

    await user.click(await link('Leave'));

    expect(await screen.findByRole('dialog', { name: 'Leave the exam?' })).toBeInTheDocument();
  });

  test('without answers it does not ask', async () => {
    const { user } = await openTest(makeTest());

    await user.click(await link('Leave'));

    expect(await heading('React')).toBeInTheDocument();
  });

  test('after the results it does not ask', async () => {
    const { user } = await openTest(makeTest());
    await answerWith(user, 'right one 1');
    await user.click(await link('Question 3, not answered'));
    await user.click(await button('Finish with 2 unanswered'));
    await heading('1 of 3 correct');

    await user.click(await link('New test'));

    expect(await heading('React')).toBeInTheDocument();
  });

  describe('with the Back button of Android', () => {
    /** Like the browser: only the newest watcher gets the Back button, and it works once. */
    let watchers: FakeCloseWatcher[] = [];
    class FakeCloseWatcher {
      onclose: (() => void) | null = null;
      constructor() {
        watchers.push(this);
      }
      destroy() {
        watchers = watchers.filter((watcher) => watcher !== this);
      }
    }
    function pressBack() {
      const watcher = watchers.at(-1);
      if (!watcher) throw new Error('The browser would go back');
      act(() => {
        watcher.destroy();
        watcher.onclose?.();
      });
    }

    beforeEach(() => {
      watchers = [];
      vi.stubGlobal('CloseWatcher', FakeCloseWatcher);
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
    });
    afterEach(() => {
      vi.unstubAllGlobals();
    });

    test('asks without leaving the page, again and again', async () => {
      const { user, address } = await openTest(makeTest());
      expect(watchers).toHaveLength(0); // no answers yet: Back simply goes back
      await answerWith(user, 'right one 1');

      for (let time = 1; time <= 2; time += 1) {
        pressBack();
        expect(await screen.findByRole('dialog', { name: 'Leave this test?' })).toBeVisible();
        expect(address()).toBe('/tests/test-1?q=1');
        await user.click(await button('Stay'));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      }
    });

    test('Leave goes to the topic page and does not ask twice', async () => {
      const { user, address } = await openTest(makeTest());
      await answerWith(user, 'right one 1');

      pressBack();
      await user.click(await button('Leave'));

      expect(await heading('React')).toBeInTheDocument();
      expect(address()).toBe('/topics/react');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(watchers).toHaveLength(0);
    });
  });
});
