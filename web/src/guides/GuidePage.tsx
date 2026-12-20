import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router';
import { BackLink } from '../components/BackLink.tsx';
import { ButtonLink } from '../components/Button.tsx';
import { LoadingPage } from '../components/LoadingPage.tsx';
import { Page } from '../components/Page.tsx';
import styles from './GuidePage.module.css';
import { useGuide } from './guides.api.ts';
import { findHeadings } from './headings.ts';

// Only this page needs the Markdown library, so the quiz doesn't have to download it.
const GuideText = lazy(() =>
  import('./GuideText.tsx').then((module) => ({ default: module.GuideText })),
);

/** The theory of one section, to read before the quiz. */
export function GuidePage() {
  const { slug = '', sectionId = '' } = useParams();
  const { data: guide, error, refetch } = useGuide(slug, sectionId);

  if (!guide) return <LoadingPage error={error} onRetry={() => void refetch()} />;

  const { topic, section, sections, text } = guide;
  const topicPage = `/topics/${topic.slug}?section=${section.id}`;

  return (
    <Page title={`${topic.name} guide, ${section.name}`}>
      <header className={styles.header}>
        <BackLink to={topicPage}>{topic.name}</BackLink>
        <h1 className={styles.title}>{section.name} guide</h1>
        <nav aria-label="Guides" className={styles.guides}>
          {sections.map(({ id, name, color }) => (
            <Link
              key={id}
              to={`/topics/${topic.slug}/guides/${id}`}
              className={styles.guide}
              data-color={color}
              aria-current={id === section.id ? 'page' : undefined}
            >
              {name}
            </Link>
          ))}
        </nav>
      </header>

      <div key={section.id} className={styles.columns} data-color={section.color}>
        <Contents text={text} />
        <article className={styles.article}>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <GuideText text={text} />
          </Suspense>
          <ButtonLink to={topicPage}>Go to the {section.name} quiz</ButtonLink>
        </article>
      </div>
    </Page>
  );
}

/** PC: always visible next to the text. Phone: a button that opens the list. */
function Contents({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="On this page" className={styles.contents}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? 'Hide contents' : 'On this page'}
      </button>
      <ul className={styles.headings} data-open={open}>
        {findHeadings(text).map(({ id, level, text }) => (
          <li key={id}>
            {/* replace: Back leaves the guide instead of going through all headings */}
            <Link to={`#${id}`} replace data-level={level} onClick={() => setOpen(false)}>
              {text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
