import type {
  AnswerRequest,
  FinishTestRequest,
  StartTestRequest,
  TestResponse,
} from '@quizgrid/shared';
import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { request } from '../api/client.ts';
import { shouldRetry } from '../api/query-client.ts';
import { useExamAnswersStore } from './exam-answers.ts';

// Everything the quiz screens load and save. The components don't know about HTTP.

const testKey = (testId: string) => ['test', testId];
const answerKey = (testId: string) => ['answer', testId];

// Requests with the same scope run one after another. So Finish waits until all answers are saved.
const testScope = (testId: string) => ({ id: `test-${testId}` });

export function useTest(testId: string) {
  return useQuery({
    queryKey: testKey(testId),
    queryFn: () => request<TestResponse>('GET', `/tests/${testId}`),
    // Only this page changes the test. Loading it again in the middle could hide an answer
    // that is still on its way to the server.
    staleTime: Infinity,
  });
}

export function useStartTest() {
  const openTest = useOpenNewTest();
  return useMutation({
    mutationFn: (body: StartTestRequest) => request<TestResponse>('POST', '/tests', body),
    onSuccess: openTest,
  });
}

export function useRetryIncorrect(testId: string) {
  const openTest = useOpenNewTest();
  return useMutation({
    mutationFn: () => request<TestResponse>('POST', `/tests/${testId}/retry`),
    onSuccess: openTest,
  });
}

/** The reply has the whole test already, so the test page doesn't have to load it again. */
function useOpenNewTest() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async (test: TestResponse) => {
    queryClient.setQueryData(testKey(test.id), test);
    await navigate(`/tests/${test.id}?q=1`);
  };
}

type Answer = AnswerRequest & { questionId: number };

/** Shows the answer at once and saves it in the background. */
export function useAnswerQuestion(testId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: answerKey(testId),
    scope: testScope(testId),
    mutationFn: ({ questionId, optionId }: Answer) =>
      request<void>('PUT', `/tests/${testId}/answers/${questionId}`, { optionId }),
    // Safe to repeat: the API accepts the same answer twice.
    retry: shouldRetry,
    onMutate: ({ questionId, optionId }) => {
      showAnswer(queryClient, testId, questionId, optionId);
    },
    onError: async (_error, { questionId }) => {
      showAnswer(queryClient, testId, questionId, null);
      // Maybe the server has another answer, for example from a second tab.
      // Ask only when no other answer is on its way, because the reply would not include it.
      if (queryClient.isMutating({ mutationKey: answerKey(testId) }) === 1) {
        await queryClient.invalidateQueries({ queryKey: testKey(testId) });
      }
    },
  });
}

function showAnswer(
  queryClient: QueryClient,
  testId: string,
  questionId: number,
  optionId: number | null,
) {
  queryClient.setQueryData<TestResponse>(
    testKey(testId),
    (test) =>
      test && {
        ...test,
        questions: test.questions.map((question) =>
          question.id === questionId ? { ...question, chosenOptionId: optionId } : question,
        ),
      },
  );
}

/** Ids of the questions whose answer could not be saved. */
export function useFailedAnswers(testId: string): number[] {
  return useMutationState({
    filters: { mutationKey: answerKey(testId), status: 'error' },
    select: (mutation) => (mutation.state.variables as Answer).questionId,
  });
}

export function useFinishTest(testId: string) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    scope: testScope(testId),
    mutationFn: (body: FinishTestRequest) =>
      request<TestResponse>('POST', `/tests/${testId}/finish`, body),
    retry: shouldRetry, // safe to repeat as well: finishing twice gives the same result
    onSuccess: async (test) => {
      // First the result, then the address: a running test without ?q= would open a question.
      // flushSync shows both changes at once.
      queryClient.setQueryData(testKey(testId), test);
      await navigate(`/tests/${testId}`, { replace: true, flushSync: true });
      // Only now: until the server has the answers, this device keeps the only copy.
      useExamAnswersStore.getState().clear(testId);
    },
  });
}
