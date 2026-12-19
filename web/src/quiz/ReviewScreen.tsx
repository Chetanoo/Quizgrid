import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import { BackLink } from '../components/BackLink.tsx';
import { Explanation } from './Explanation.tsx';
import { correctLetter } from './questions.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import { StepLinks } from './StepLinks.tsx';

interface Props {
  test: TestResponse;
  question: TestQuestion;
}

/** One question of a finished test. */
export function ReviewScreen({ test, question }: Props) {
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

      <StepLinks position={question.position} total={test.questions.length} />
    </QuestionScreen>
  );
}
