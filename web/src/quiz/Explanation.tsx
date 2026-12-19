import type { TestQuestion } from '@quizgrid/shared';
import { RichText } from '../components/RichText.tsx';
import styles from './Explanation.module.css';

interface Props {
  title: string;
  tone?: 'correct' | 'incorrect';
  question: TestQuestion;
  note?: string;
}

export function Explanation({ title, tone, question, note }: Props) {
  return (
    <section className={styles.explanation}>
      <h2 className={styles.title} data-tone={tone}>
        {title}
      </h2>
      <p>
        <RichText text={question.solution?.explanation ?? ''} />
      </p>
      {note && <p className={styles.note}>{note}</p>}
    </section>
  );
}
