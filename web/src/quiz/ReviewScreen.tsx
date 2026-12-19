import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import { BackLink } from '../components/BackLink.tsx';
import { ButtonLink } from '../components/Button.tsx';
import { Explanation } from './Explanation.tsx';
import { correctLetter } from './questions.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import styles from './QuestionScreen.module.css';

interface Props {
  test: TestResponse;
  question: TestQuestion;
}

/** One question of a finished test. */
export function ReviewScreen({ test, question }: Props) {
  const { position } = question;

  return (
    <QuestionScreen
      test={test}
      question={question}
      title={`Review, ${test.topic.name} ${test.mode}`}
      back={<BackLink to={`/tests/${test.id}`}>Results</BackLink>}
    >
      <Explanation
        title={`Why ${correctLetter(question)} is correct`}
        question={question}
        {...(question.chosenOptionId === null && { note: 'You did not answer this question.' })}
      />

      <div className={styles.steps}>
        {position > 1 && (
          <ButtonLink to={`?q=${position - 1}`} replace variant="secondary">
            Previous
          </ButtonLink>
        )}
        {position < test.questions.length && (
          <ButtonLink to={`?q=${position + 1}`} replace>
            Next
          </ButtonLink>
        )}
      </div>
    </QuestionScreen>
  );
}
