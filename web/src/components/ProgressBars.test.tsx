import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { barWidths, ProgressBars } from './ProgressBars.tsx';

test('correct and mistakes are shares of the whole bar', () => {
  expect(barWidths({ total: 20, correct: 5, mistakes: 2 })).toEqual({ correct: 25, mistake: 10 });
});

test('every bar has the same length, whatever the number of questions', () => {
  const short = barWidths({ total: 15, correct: 15, mistakes: 0 });
  const long = barWidths({ total: 100, correct: 100, mistakes: 0 });

  expect(short.correct).toBe(100);
  expect(long.correct).toBe(100);
});

test('a section without questions is an empty bar', () => {
  expect(barWidths({ total: 0, correct: 0, mistakes: 0 })).toEqual({ correct: 0, mistake: 0 });
});

test('draws one bar per section in its color, hidden from screen readers', () => {
  const { container } = render(
    <ProgressBars
      bars={[
        { total: 15, correct: 3, mistakes: 0, color: 'blue' },
        { total: 15, correct: 0, mistakes: 0, color: 'teal' },
      ]}
    />,
  );

  const bars = container.querySelectorAll('[data-color]');
  expect([...bars].map((bar) => bar.getAttribute('data-color'))).toEqual(['blue', 'teal']);
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
});

test('the bars can stand side by side', () => {
  const { container } = render(
    <ProgressBars bars={[{ total: 15, correct: 3, mistakes: 0 }]} layout="row" />,
  );

  expect(container.firstElementChild).toHaveAttribute('data-layout', 'row');
});
