import { describe, expect, test } from 'vitest';
import type { Square } from '../components/Squares.tsx';
import { countColumns, countCorrect, mixSquares, progressSquares } from './progress.ts';

const section = (correct: number, mistakes: number, color = 'blue') => ({
  total: 15,
  fresh: 15 - correct - mistakes,
  mistakes,
  color,
});

/** Easy to read in a test: # is correct, + is a mistake, . is fresh. */
const draw = (squares: Square[]) =>
  squares.map(({ status }) => ({ correct: '#', mistake: '+', fresh: '.' })[status]).join('');

test('a mistake does not count as progress', () => {
  expect(countCorrect(section(4, 6))).toBe(4);
});

test('a section has one square per question', () => {
  expect(draw(progressSquares(section(4, 6)))).toBe('####++++++.....');
});

test.each([
  [15, 5],
  [16, 6],
  [20, 7],
  [1, 1],
])('%i questions fit into three rows of %i squares', (total, columns) => {
  expect(countColumns({ total })).toBe(columns);
});

describe('mix', () => {
  /** The three squares of one section, from top to bottom. */
  const column = (correct: number, mistakes: number) =>
    draw(mixSquares([section(correct, mistakes)]));

  test.each([
    [0, 0, '...'],
    [4, 0, '...'],
    [5, 0, '#..'],
    [5, 5, '#+.'],
    [14, 1, '##+'],
    [14, 0, '##.'],
    [15, 0, '###'],
    [0, 15, '+++'],
  ])('%i correct and %i mistakes look like %s', (correct, mistakes, expected) => {
    expect(column(correct, mistakes)).toBe(expected);
  });

  test('each column belongs to one section', () => {
    const squares = mixSquares([section(15, 0, 'blue'), section(0, 0, 'teal')]);

    expect(draw(squares)).toBe('#.#.#.');
    expect(squares.map(({ color }) => color).slice(0, 4)).toEqual(['blue', 'teal', 'blue', 'teal']);
  });

  test('a section without questions does not break it', () => {
    expect(draw(mixSquares([{ total: 0, fresh: 0, mistakes: 0, color: 'blue' }]))).toBe('...');
  });
});
