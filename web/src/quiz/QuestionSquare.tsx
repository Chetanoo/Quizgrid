import type { TestQuestion } from '@quizgrid/shared';
import { Link } from 'react-router';
import { Icon } from '../components/Icon.tsx';
import { getStatus } from './questions.ts';
import styles from './QuestionSquare.module.css';

interface Props {
  question: TestQuestion;
  finished: boolean;
  isCurrent?: boolean;
  /** Replace the history entry, so Back leaves the test instead of going through all questions */
  replace?: boolean;
  onClick?: () => void;
}

const labels = {
  open: 'not answered',
  answered: 'answered',
  correct: 'correct',
  incorrect: 'incorrect',
};
const icons = { open: null, answered: null, correct: 'check', incorrect: 'cross' } as const;

/** A numbered square that opens a question. */
export function QuestionSquare({ question, finished, isCurrent, replace, onClick }: Props) {
  const { position, chosenOptionId } = question;
  const status = getStatus(question, finished);
  const icon = icons[status];
  const label = finished && chosenOptionId === null ? 'not answered' : labels[status];

  return (
    <Link
      to={`?q=${position}`}
      replace={replace ?? false}
      onClick={onClick}
      className={styles.square}
      data-status={status}
      aria-label={`Question ${position}, ${label}`}
      aria-current={isCurrent ? 'true' : undefined}
    >
      {position}
      {icon && <Icon name={icon} size={11} />}
    </Link>
  );
}
