export interface Heading {
  level: 2 | 3;
  text: string;
  /** The part after # in the address */
  id: string;
}

/** The headings of a guide, for the list "On this page". */
export function findHeadings(markdown: string): Heading[] {
  // A line like "## comment" inside a code block is not a heading.
  const withoutCode = markdown.replace(/^```[\s\S]*?^```/gm, '');

  return [...withoutCode.matchAll(/^(##|###) (.+)$/gm)].map(([, marks, title]) => {
    const text = title!.replace(/[`*]/g, '').trim();
    return { level: marks === '##' ? 2 : 3, text, id: headingId(text) };
  });
}

/** "Don’t store what you can compute" becomes "dont-store-what-you-can-compute". */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
