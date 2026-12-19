import { Navigate, useParams, useSearchParams } from 'react-router';
import { LoadingPage } from '../components/LoadingPage.tsx';
import { useExamAnswers } from './exam-answers.ts';
import { ExamScreen } from './ExamScreen.tsx';
import { PracticeScreen } from './PracticeScreen.tsx';
import { useTest } from './quiz.api.ts';
import { ResultsScreen } from './ResultsScreen.tsx';
import { ReviewScreen } from './ReviewScreen.tsx';

/**
 * One address for the whole life of a test:
 *   running:   /tests/:testId?q=3  the question
 *   finished:  /tests/:testId      the results
 *              /tests/:testId?q=3  one answer from the results
 */
export function TestPage() {
  const { testId = '' } = useParams();
  const [params] = useSearchParams();
  const { data: test, error, refetch } = useTest(testId);
  const examAnswers = useExamAnswers(testId);

  if (!test) return <LoadingPage error={error} onRetry={() => void refetch()} />;

  const position = Number(params.get('q'));
  const question = test.questions.find((candidate) => candidate.position === position);

  if (test.result) {
    return question ? (
      <ReviewScreen test={test} question={question} />
    ) : (
      <ResultsScreen test={test} result={test.result} />
    );
  }

  if (!question) {
    const firstOpen = test.questions.find(
      ({ id, chosenOptionId }) => chosenOptionId === null && !(id in examAnswers),
    );
    return <Navigate to={`?q=${firstOpen?.position ?? 1}`} replace />;
  }

  if (test.mode === 'exam') return <ExamScreen test={test} question={question} />;

  // The key starts every question fresh, so the selected option does not move to the next one.
  return <PracticeScreen key={question.id} test={test} question={question} />;
}
