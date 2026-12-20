import { Squares, type SquareStatus } from '../components/Squares.tsx';
import { countCorrect } from './progress.ts';
import styles from './ProgressSummary.module.css';

interface Props {
  counts: { total: number; fresh: number; mistakes: number };
}

/** The progress in numbers. The squares in front of them explain the squares of the levels. */
export function ProgressSummary({ counts }: Props) {
  const parts: { status: SquareStatus; text: string }[] = [
    { status: 'correct', text: `${countCorrect(counts)} of ${counts.total} correct` },
    { status: 'mistake', text: `${counts.mistakes} to retry` },
    { status: 'fresh', text: `${counts.fresh} fresh` },
  ];

  return (
    <ul className={styles.summary} aria-label="Your progress" data-color="mix">
      {parts.map(({ status, text }) => (
        <li key={status} className={styles.part}>
          <span className={styles.square}>
            <Squares squares={[{ status }]} columns={1} />
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}
