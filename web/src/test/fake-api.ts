import type {
  AnswerRequest,
  FinishTestRequest,
  GuideResponse,
  SectionSummary,
  TestQuestion,
  TestResponse,
  TopicResponse,
  TopicSummary,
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
  testLength: { section: 16, mix: 20 },
  unfinishedTest: null,
  sections: [
    makeSection({ id: 1, name: 'Junior', color: 'blue', fresh: 5, mistakes: 2 }),
    makeSection({ id: 2, name: 'Mid', color: 'teal', fresh: 0, mistakes: 0 }),
  ],
};

const otherTopic: TopicSummary = {
  id: 2,
  slug: 'node',
  name: 'Node',
  sections: [makeSection({ id: 3, name: 'Junior', color: 'blue', fresh: 15, mistakes: 0 }, false)],
};

function makeSection(
  section: Omit<SectionSummary, 'description' | 'hasGuide' | 'total'>,
  hasGuide = true,
): SectionSummary {
  return { description: `About ${section.name}`, hasGuide, total: 15, ...section };
}

export function makeGuide(sectionId: number): GuideResponse {
  const sections = topic.sections.map(({ id, name, color }) => ({ id, name, color }));
  const section = sections.find(({ id }) => id === sectionId)!;
  const text = `
Intro to ${section.name}.

## State

### Keys in \`lists\`

| Key | Good |
| --- | --- |
| id | Yes |

## Check yourself

- Is an index a good key?

  Only for a list that never changes.

- A normal item
`;
  return { topic: { slug: topic.slug, name: topic.name }, section, text, sections };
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
    solution: {
      correctOptionId: first + 1,
      explanation: `Because of \`reason ${position}\`.`,
      // Only the first question has a link to the guide.
      guide: position === 1 ? { sectionId: 1, heading: 'Keys in lists' } : null,
    },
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

/** A running exam: the same questions without their solutions */
export function makeExam(): TestResponse {
  const test = makeTest({ mode: 'exam' });
  return { ...test, questions: test.questions.map((item) => ({ ...item, solution: null })) };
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
    http.post<never, FinishTestRequest>('/api/tests/:testId/finish', async ({ request }) => {
      const { answers } = await request.json();
      requests.push(['finish', ...answers.map((a) => `${a.questionId}: ${a.optionId}`)].join(' '));
      // An exam gets its answers and its solutions now.
      const solved = makeTest().questions;
      test = {
        ...test,
        questions: test.questions.map((question, index) => ({
          ...question,
          chosenOptionId:
            answers.find(({ questionId }) => questionId === question.id)?.optionId ??
            question.chosenOptionId,
          solution: question.solution ?? solved[index]!.solution,
        })),
      };
      const correct = test.questions.filter(
        ({ chosenOptionId, solution }) => chosenOptionId === solution?.correctOptionId,
      ).length;
      const total = test.questions.length;
      const { name, color } = junior;
      test = { ...test, result: { correct, total, sections: [{ name, color, correct, total }] } };
      return HttpResponse.json(test);
    }),
  );

  return requests;
}

export const server = setupServer(
  http.get('/api/session', () => HttpResponse.json({ name: 'Anna' })),
  http.get('/api/topics', () => HttpResponse.json([topic, otherTopic])),
  http.get('/api/topics/react', () => HttpResponse.json(topic)),
  http.get<{ id: string }>('/api/topics/react/guides/:id', ({ params }) =>
    HttpResponse.json(makeGuide(Number(params.id))),
  ),
);
