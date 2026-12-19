import type { TestQuestion } from '@quizgrid/shared';
import { useState } from 'react';
import { getStatus } from './questions.ts';
import styles from './QuestionNav.module.css';
import { QuestionSquare } from './QuestionSquare.tsx';

interface Props {
  questions: TestQuestion[];
  current: number;
  finished: boolean;
}

/** PC: all squares. Phone: a thin strip that opens the squares. */
export function QuestionNav({ questions, current, finished }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="Questions" className={styles.nav}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.labels}>
          <span>
            {current} of {questions.length}
          </span>
          <span className={styles.muted}>{open ? 'Hide questions' : 'All questions'}</span>
        </span>
        <span className={styles.strip} aria-hidden="true">
          {questions.map((question) => (
            <span
              key={question.id}
              className={styles.bar}
              data-status={getStatus(question, finished)}
              data-current={question.position === current}
            />
          ))}
        </span>
      </button>

      <div className={styles.squares} data-open={open}>
        {questions.map((question) => (
          <QuestionSquare
            key={question.id}
            question={question}
            finished={finished}
            isCurrent={question.position === current}
            replace
            onClick={() => setOpen(false)}
          />
        ))}
      </div>
    </nav>
  );
}
