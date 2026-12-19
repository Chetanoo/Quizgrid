const markup = /(`[^`]+`|\[[^\]]+\]\(https:\/\/[^)\s]+\))/;

/**
 * Shows the small part of Markdown that the questions use: `code` and [links](https://...).
 * React builds the elements, so HTML inside a question is shown as text and never runs.
 */
export function RichText({ text }: { text: string }) {
  // split() with a group keeps the matches: 'a `b` c' gives ['a ', '`b`', ' c'].
  return text.split(markup).map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    const link = /^\[(.+)\]\((https:.+)\)$/.exec(part);
    if (link) {
      return (
        <a key={index} href={link[2]} target="_blank" rel="noreferrer">
          {link[1]}
        </a>
      );
    }

    return part;
  });
}
