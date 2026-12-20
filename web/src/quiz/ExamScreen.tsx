import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import { useState } from 'react';
import { BackLink } from '../components/BackLink.tsx';
import { Button } from '../components/Button.tsx';
import { toRequest, useExamAnswers, useExamAnswersStore } from './exam-answers.ts';
import { FinishExamDialog } from './FinishExamDialog.tsx';
import { LeaveTestDialog } from './LeaveTestDialog.tsx';
import { countOpen } from './questions.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import styles from './QuestionScreen.module.css';
import { useFinishTest } from './quiz.api.ts';
import { StepLinks } from './StepLinks.tsx';

interface Props {
  test: TestResponse;
  question: TestQuestion;
}

export function ExamScreen({ test, question }: Props) {
  const answers = useExamAnswers(test.id);
  const select = useExamAnswersStore((state) => state.select);
  const finish = useFinishTest(test.id);
  const [isAsking, setIsAsking] = useState(false);

  // The server doesn't know the answers yet, so they are added here.
  const questions = test.questions.map((item) => ({
    ...item,
    chosenOptionId: answers[item.id] ?? null,
  }));
  const openCount = countOpen(questions);

  return (
    <QuestionScreen
      test={{ ...test, questions }}
      question={question}
      title={`${test.topic.name} exam, ${test.section?.name ?? 'mix'}`}
      back={<BackLink to={`/topics/${test.topic.slug}`}>Leave</BackLink>}
      action={
        <Button variant="secondary" onClick={() => setIsAsking(true)}>
          Finish exam
        </Button>
      }
      selectedId={answers[question.id] ?? null}
      onSelect={(optionId) => select(test.id, question.id, optionId)}
    >
      <p className={styles.hint}>
        {openCount === 0
          ? 'All questions are answered.'
          : `${openCount} ${openCount === 1 ? 'question needs' : 'questions need'} an answer.`}{' '}
        You can change answers until you finish.
      </p>

      <StepLinks position={question.position} total={test.questions.length} />

      <LeaveTestDialog
        title="Leave the exam?"
        text="Your answers stay on this device. You can continue later, until you start a new test."
        hasAnswers={openCount < questions.length}
        topicPage={`/topics/${test.topic.slug}`}
      />
      {isAsking && (
        <FinishExamDialog
          openCount={openCount}
          isSending={finish.isPending}
          failed={finish.isError}
          onFinish={() => finish.mutate(toRequest(answers))}
          onClose={() => setIsAsking(false)}
        />
      )}
    </QuestionScreen>
  );
}
