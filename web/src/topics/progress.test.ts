import { expect, test } from 'vitest';
import { countCorrect, progressBar, sumSections } from './progress.ts';

const section = (correct: number, mistakes: number, color = 'blue') => ({
  total: 15,
  fresh: 15 - correct - mistakes,
  mistakes,
  color,
});

test('a mistake does not count as progress', () => {
  expect(countCorrect(section(4, 6))).toBe(4);
});

test('a section becomes a bar with its counts and color', () => {
  expect(progressBar(section(4, 6, 'teal'))).toEqual({
    total: 15,
    correct: 4,
    mistakes: 6,
    color: 'teal',
  });
});

test('the counts of all sections add up', () => {
  expect(sumSections([section(4, 6), section(1, 0)])).toEqual({
    total: 30,
    fresh: 19,
    mistakes: 6,
  });
});
