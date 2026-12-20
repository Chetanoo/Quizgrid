import { BarSwatch, type BarPart } from '../components/ProgressBars.tsx';
import { countCorrect } from './progress.ts';
import styles from './ProgressSummary.module.css';

interface Props {
  counts: { total: number; fresh: number; mistakes: number };
}

/** The progress in numbers. The pieces in front of them explain the parts of the bars. */
export function ProgressSummary({ counts }: Props) {
  const parts: { part: BarPart; text: string }[] = [
    { part: 'correct', text: `${countCorrect(counts)} of ${counts.total} correct` },
    { part: 'mistake', text: `${counts.mistakes} to retry` },
    { part: 'fresh', text: `${counts.fresh} fresh` },
  ];

  return (
    <ul className={styles.summary} aria-label="Your progress" data-color="mix">
      {parts.map(({ part, text }) => (
        <li key={part} className={styles.part}>
          <BarSwatch part={part} />
          {text}
        </li>
      ))}
    </ul>
  );
}
