import { readFileSync } from 'node:fs';

/**
 * Reads the text of a guide, for example 'react/junior'. Guides are long, so they are Markdown
 * files instead of strings in the code. db:setup copies them into the database.
 */
export function readGuide(name: string): string {
  return readFileSync(new URL(`./guides/${name}.md`, import.meta.url), 'utf8');
}
