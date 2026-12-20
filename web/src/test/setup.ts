import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { useExamAnswersStore } from '../quiz/exam-answers.ts';
import { setNeedsLogin } from '../session/login-state.ts';
import { server } from './fake-api.ts';

// jsdom has no layout, so it can't scroll.
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();
window.matchMedia = vi.fn().mockReturnValue({ matches: false });

// jsdom doesn't know modal dialogs either.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

// Removes the rendered page after each test, so tests don't see each other's elements.
afterEach(() => {
  cleanup();
  server.resetHandlers();
  useExamAnswersStore.setState({ byTest: {} });
  setNeedsLogin(false);
});

afterAll(() => server.close());
