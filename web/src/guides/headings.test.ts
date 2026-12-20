import { expect, test } from 'vitest';
import { findHeadings } from './headings.ts';

test('finds the headings and skips code blocks', () => {
  const markdown = `Intro

## Hooks in depth

### Don’t use \`memo\` everywhere

\`\`\`sh
## not a heading
\`\`\`

#### Too deep
`;

  expect(findHeadings(markdown)).toEqual([
    { level: 2, text: 'Hooks in depth', id: 'hooks-in-depth' },
    { level: 3, text: 'Don’t use memo everywhere', id: 'dont-use-memo-everywhere' },
  ]);
});
