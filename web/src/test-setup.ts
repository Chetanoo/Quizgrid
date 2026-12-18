import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Removes the rendered page after each test, so tests don't see each other's elements.
afterEach(cleanup);
