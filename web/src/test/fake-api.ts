import type {
  AnswerRequest,
  SectionSummary,
  TestQuestion,
  TestResponse,
  TopicResponse,
} from '@quizgrid/shared';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

// Answers the requests of the frontend, so its tests need no API and no database.
// It is simple on purpose: the real rules are tested in api/.

const junior = { name: 'Junior', color: 'blue', position: 1 };

export const topic: TopicResponse = {
  id: 1,
  slug: 'react',
  name: 'React',
  testLength: { section: 15, mix: 20 },
  sections: [
    makeSection({ id: 1, name: 'Junior', color: 'blue', fresh: 5, mistakes: 2 }),
    makeSection({ id: 2, name: 'Mid', color: 'teal', fresh: 0, mistakes: 0 }),
  ],
};

function makeSection(section: Omit<SectionSummary, 'description' | 'total'>): SectionSummary {
  return { description: `About ${section.name}`, total: 15, ...section };
}

/** Question 1 has the ids 11 to 14 for its options, question 2 has 21 to 24. B is correct. */
function makeQuestion(position: number, text: string): TestQuestion {
  const first = position * 10 + 1;
  return {
    id: position,
    position,
    section: junior,
    text,
    code: null,
    options: ['wrong one', 'right one', 'wrong two', 'wrong three'].map((name, index) => ({
      id: first + index,
      text: `${name} ${position}`,
    })),
    chosenOptionId: null,
    correctOptionId: first + 1,
    explanation: `Because of \`reason ${position}\`.`,
  };
}

export function makeTest(change: Partial<TestResponse> = {}): TestResponse {
  return {
    id: 'test-1',
    mode: 'practice',
    topic: { slug: 'react', name: 'React' },
    section: { id: 1, name: 'Junior' },
    questions: [
      makeQuestion(1, 'What does `useState` return?'),
      makeQuestion(2, 'What is a key?'),
      makeQuestion(3, 'What is a ref?'),
    ],
    result: null,
    ...change,
  };
}

/** Remembers one test, like the database does. */
export function serveTest(test: TestResponse) {
  const requests: string[] = [];

  server.use(
    http.get('/api/tests/:testId', () => HttpResponse.json(test)),
    http.put<{ questionId: string }, AnswerRequest>(
      '/api/tests/:testId/answers/:questionId',
      async ({ params, request }) => {
        const { optionId } = await request.json();
        requests.push(`answer ${params.questionId}: ${optionId}`);
        test = {
          ...test,
          questions: test.questions.map((question) =>
            question.id === Number(params.questionId)
              ? { ...question, chosenOptionId: optionId }
              : question,
          ),
        };
        return new HttpResponse(null, { status: 204 });
      },
    ),
    http.post('/api/tests/:testId/finish', () => {
      requests.push('finish');
      const correct = test.questions.filter(
        ({ chosenOptionId, correctOptionId }) => chosenOptionId === correctOptionId,
      ).length;
      const total = test.questions.length;
      const { name, color } = junior;
      test = { ...test, result: { correct, total, sections: [{ name, color, correct, total }] } };
      return HttpResponse.json(test);
    }),
  );

  return requests;
}

export const server = setupServer(http.get('/api/topics/react', () => HttpResponse.json(topic)));
