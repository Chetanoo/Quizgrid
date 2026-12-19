import { ButtonLink } from '../components/Button.tsx';
import styles from './QuestionScreen.module.css';

/** Previous and Next, for an exam and for the review. */
export function StepLinks({ position, total }: { position: number; total: number }) {
  return (
    <div className={styles.steps}>
      {position > 1 && (
        <ButtonLink to={`?q=${position - 1}`} replace variant="secondary">
          Previous
        </ButtonLink>
      )}
      {position < total && (
        <ButtonLink to={`?q=${position + 1}`} replace>
          Next
        </ButtonLink>
      )}
    </div>
  );
}
