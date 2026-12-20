import type { TopicSummary } from '@quizgrid/shared';
import { Link } from 'react-router';
import { Squares } from '../components/Squares.tsx';
import { countCorrect, progressSquares, sumSections } from '../topics/progress.ts';
import styles from './TopicCard.module.css';

export function TopicCard({ topic }: { topic: TopicSummary }) {
  const counts = sumSections(topic.sections);

  return (
    <Link to={`/topics/${topic.slug}`} className={styles.card}>
      <span>
        <span className={styles.name}>{topic.name}</span>
        <span className={styles.progress}>
          {countCorrect(counts)} of {counts.total} questions correct
        </span>
      </span>
      {/* All sections of a topic have the same length, so each row is one section. */}
      <Squares
        squares={topic.sections.flatMap(progressSquares)}
        columns={Math.max(...topic.sections.map(({ total }) => total))}
      />
    </Link>
  );
}
