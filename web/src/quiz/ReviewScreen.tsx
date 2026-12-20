import type { TestQuestion, TestResponse } from '@quizgrid/shared';
import { BackLink } from '../components/BackLink.tsx';
import { Explanation } from './Explanation.tsx';
import { correctLetter, getStatus } from './questions.ts';
import { QuestionScreen } from './QuestionScreen.tsx';
import { StepLinks } from './StepLinks.tsx';

interface Props {
  test: TestResponse;
  question: TestQuestion;
}

/** One question of a finished test. */
export function ReviewScreen({ test, question }: Props) {
  const skipped = getStatus(question, true) === 'skipped';

  return (
    <QuestionScreen
      test={test}
      question={question}
      title={`Review, ${test.topic.name} ${test.mode}`}
      back={<BackLink to={`/tests/${test.id}`}>Results</BackLink>}
      note={skipped ? 'You skipped this question.' : undefined}
    >
      <Explanation
        title={`Why ${correctLetter(question)} is correct`}
        question={question}
        topicSlug={test.topic.slug}
      />

      <StepLinks position={question.position} total={test.questions.length} />
    </QuestionScreen>
  );
}
