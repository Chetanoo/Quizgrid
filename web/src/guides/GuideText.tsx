import { Children, isValidElement, type ReactNode, useEffect } from 'react';
import Markdown, { type Components } from 'react-markdown';
import { useLocation } from 'react-router';
import remarkGfm from 'remark-gfm';
import styles from './GuideText.module.css';
import { headingId } from './headings.ts';

const plugins = [remarkGfm]; // adds tables

const components: Components = {
  h2: ({ children }) => <h2 id={headingId(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={headingId(textOf(children))}>{children}</h3>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
  // A wide table scrolls by itself, so the page never moves sideways.
  table: ({ children }) => (
    <div className={styles.table}>
      <table>{children}</table>
    </div>
  ),
  li: ({ children }) => <ListItem>{children}</ListItem>,
};

/**
 * Shows a guide. react-markdown builds React elements and ignores HTML inside the text, so nothing
 * in a guide can run as a script.
 */
export function GuideText({ text }: { text: string }) {
  const { hash } = useLocation();

  // The browser looks for #some-heading before the text has arrived, so it needs a second try.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);

  return (
    <div className={styles.text}>
      <Markdown remarkPlugins={plugins} components={components}>
        {text}
      </Markdown>
    </div>
  );
}

/** In a guide, a list item with two paragraphs is a question with a hidden answer. */
function ListItem({ children }: { children: ReactNode }) {
  const [question, ...answer] = Children.toArray(children).filter((child) =>
    isValidElement<{ children: ReactNode }>(child),
  );
  if (question?.type !== 'p' || answer.length === 0) return <li>{children}</li>;

  return (
    <li className={styles.question}>
      <details>
        <summary>{question.props.children}</summary>
        {answer}
      </details>
    </li>
  );
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(textOf).join('');
  return isValidElement<{ children: ReactNode }>(node) ? textOf(node.props.children) : '';
}
