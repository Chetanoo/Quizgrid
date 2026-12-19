import type { UnfinishedTest } from '@quizgrid/shared';
import { Link } from 'react-router';
import { useExamAnswers } from '../quiz/exam-answers.ts';
import styles from './ContinueCard.module.css';

/** The way back to a test that was left in the middle. */
export function ContinueCard({ test }: { test: UnfinishedTest }) {
  // Practice answers are on the server, exam answers are still on this device.
  const examAnswers = useExamAnswers(test.id);
  const answered = test.mode === 'exam' ? Object.keys(examAnswers).length : test.answered;

  // Nothing to continue. Also true for an exam that was started on another device.
  if (answered === 0) return null;

  return (
    <Link
      to={`/tests/${test.id}`}
      className={styles.card}
      data-color={test.section?.color ?? 'mix'}
    >
      <span>
        <span className={styles.title}>Unfinished {test.mode}</span>
        <span className={styles.progress}>
          {test.section?.name ?? 'Mix'}, {answered} of {test.total} answered
        </span>
      </span>
      <span className={styles.action}>Continue</span>
    </Link>
  );
}
