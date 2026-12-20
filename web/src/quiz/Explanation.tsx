import type { TestQuestion } from '@quizgrid/shared';
import { Link } from 'react-router';
import { RichText } from '../components/RichText.tsx';
import { headingId } from '../guides/headings.ts';
import styles from './Explanation.module.css';

interface Props {
  title: string;
  tone?: 'correct' | 'incorrect';
  question: TestQuestion;
  topicSlug: string;
  /** Opens the guide in a new tab, so a running test stays open */
  newTab?: boolean;
  note?: string;
}

export function Explanation({ title, tone, question, topicSlug, newTab = false, note }: Props) {
  const guide = question.solution?.guide;

  return (
    <section className={styles.explanation}>
      <h2 className={styles.title} data-tone={tone}>
        {title}
      </h2>
      <p>
        <RichText text={question.solution?.explanation ?? ''} />
      </p>
      {guide && (
        <p>
          <Link
            to={`/topics/${topicSlug}/guides/${guide.sectionId}#${headingId(guide.heading)}`}
            target={newTab ? '_blank' : undefined}
            className={styles.guide}
          >
            Read more: {guide.heading}
          </Link>
          {newTab && <span className={styles.note}> (new tab)</span>}
        </p>
      )}
      {note && <p className={styles.note}>{note}</p>}
    </section>
  );
}
