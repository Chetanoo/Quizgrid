import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import { useState } from 'react';
import { Link } from 'react-router';
import { useOnline } from '../api/use-online.ts';
import { BackLink } from '../components/BackLink.tsx';
import { Button, ButtonLink } from '../components/Button.tsx';
import { Explanation } from './Explanation.tsx';
import { LeaveTestDialog } from './LeaveTestDialog.tsx';
import { correctLetter, countOpen, findNextOpen, getStatus } from './questions.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import styles from './QuestionScreen.module.css';
import { useAnswerQuestion, useFailedAnswers, useFinishTest } from './quiz.api.ts';

interface Props {
  test: TestResponse;
  question: TestQuestion;
}

export function PracticeScreen({ test, question }: Props) {
  // Selecting is free. Only "Check answer" counts, so a wrong tap does no harm.
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const answer = useAnswerQuestion(test.id);
  const failedIds = useFailedAnswers(test.id);
  const online = useOnline();

  const status = getStatus(question, false);
  const notSaved = test.questions.filter(
    ({ id, chosenOptionId }) => chosenOptionId === null && failedIds.includes(id),
  );

  return (
    <QuestionScreen
      test={test}
      question={question}
      title={`${test.topic.name} practice, ${test.section?.name ?? 'mix'}`}
      back={<BackLink to={`/topics/${test.topic.slug}`}>Leave</BackLink>}
      selectedId={selectedId}
      onSelect={status === 'open' ? setSelectedId : undefined}
    >
      {/* Always in the page, so screen readers notice when the text appears. */}
      <div role="status">
        {status === 'correct' && (
          <Explanation
            title="Correct"
            tone="correct"
            question={question}
            topicSlug={test.topic.slug}
            newTab
          />
        )}
        {status === 'incorrect' && (
          <Explanation
            title={`Not quite. The answer is ${correctLetter(question)}.`}
            tone="incorrect"
            question={question}
            topicSlug={test.topic.slug}
            newTab
            note="Saved to Mistakes, so you can retry it later."
          />
        )}
      </div>

      {!online && (
        <p className={styles.notice}>
          You are offline. Your answers will be saved when the connection is back.
        </p>
      )}
      {notSaved.map(({ id, position }) => (
        <p key={id} className={styles.notice} role="alert">
          Your answer to question {position} was not saved.{' '}
          <Link to={`?q=${position}`} replace>
            Answer it again
          </Link>
        </p>
      ))}

      <Steps
        test={test}
        question={question}
        onCheck={
          selectedId === null
            ? undefined
            : () => answer.mutate({ questionId: question.id, optionId: selectedId })
        }
      />

      <LeaveTestDialog
        title="Leave this test?"
        text="Your answers are saved. You can continue later, until you start a new test."
        hasAnswers={countOpen(test.questions) < test.questions.length}
        topicPage={`/topics/${test.topic.slug}`}
      />
    </QuestionScreen>
  );
}

interface StepsProps extends Props {
  /** Missing while no option is selected */
  onCheck: (() => void) | undefined;
}

/** What to do next: check the answer, go to another question or finish. */
function Steps({ test, question, onCheck }: StepsProps) {
  const finish = useFinishTest(test.id);

  const answered = question.chosenOptionId !== null;
  const nextOpen = findNextOpen(test.questions, question.position);
  const openCount = countOpen(test.questions);
  const isLast = question.position === test.questions.length;

  return (
    <div className={styles.steps} data-sticky={!answered}>
      {finish.error && (
        <p className={styles.notice} role="alert">
          Could not finish the test. {finish.error.message}.
        </p>
      )}

      {/* With open questions, finishing is only offered at the end of the list. */}
      {(openCount === 0 || isLast) && (
        <Button
          variant={openCount === 0 ? 'primary' : 'secondary'}
          disabled={finish.isPending}
          onClick={() => finish.mutate({ answers: [] })}
        >
          {finish.isPending
            ? 'Finishing…'
            : openCount === 0
              ? 'See results'
              : `Finish with ${openCount} unanswered`}
        </Button>
      )}

      {nextOpen && (
        <ButtonLink
          to={`?q=${nextOpen.position}`}
          replace
          variant={answered ? 'primary' : 'secondary'}
        >
          {answered ? 'Next question' : 'Skip for now'}
        </ButtonLink>
      )}

      {!answered && (
        <Button disabled={!onCheck} onClick={onCheck}>
          Check answer
        </Button>
      )}
    </div>
  );
}
