import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { RichText } from './RichText.tsx';

test('shows code, bold text and links', () => {
  render(<RichText text="Use a **stable** `key`, see [the docs](https://react.dev/learn)." />);

  expect(screen.getByText('key').tagName).toBe('CODE');
  expect(screen.getByText('stable').tagName).toBe('STRONG');
  expect(screen.getByRole('link', { name: 'the docs' })).toHaveAttribute(
    'href',
    'https://react.dev/learn',
  );
});

test('shows HTML as text, and only opens https links', () => {
  const text = '<img src=x onerror=alert(1)> [click](javascript:alert(1))';
  const { container } = render(<RichText text={text} />);

  expect(container).toHaveTextContent(text);
  expect(container.querySelector('img, a')).toBeNull();
});
