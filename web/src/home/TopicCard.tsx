import type { TopicSummary } from '@quizgrid/shared';
import { Link } from 'react-router';
import { ProgressBars } from '../components/ProgressBars.tsx';
import { countCorrect, progressBar, sumSections } from '../topics/progress.ts';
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
      {/* One bar per section, side by side. Bars have the same length for any number of questions. */}
      <ProgressBars bars={topic.sections.map(progressBar)} layout="row" />
    </Link>
  );
}
