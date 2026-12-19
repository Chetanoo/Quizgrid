import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { server } from './fake-api.ts';

// jsdom has no layout, so it can't scroll.
window.scrollTo = vi.fn();

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));

// Removes the rendered page after each test, so tests don't see each other's elements.
afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());
