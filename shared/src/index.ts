// Types of the API contract, used by both api and web.
// Only types belong here: they disappear at build time.

/** GET /api/health */
export interface HealthResponse {
  status: 'ok';
}

/** Body of every reply with a status of 400 or higher. */
export interface ErrorResponse {
  error: { code: string; message: string };
}

/** GET /api/topics/:slug */
export interface TopicResponse {
  id: number;
  slug: string;
  name: string;
  sections: SectionSummary[];
}

export interface SectionSummary {
  id: number;
  name: string;
  color: string;
  total: number;
  /** Never answered by this user. */
  fresh: number;
  /** The latest answer of this user was wrong. */
  mistakes: number;
}

export type TestMode = 'practice' | 'exam';
export type QuestionSource = 'all' | 'fresh' | 'mistakes';

/** POST /api/tests */
export interface StartTestRequest {
  topicId: number;
  /** null = a mix of all sections */
  sectionId: number | null;
  source: QuestionSource;
  mode: TestMode;
}

/** PUT /api/tests/:testId/answers/:questionId. The reply has no body. */
export interface AnswerRequest {
  optionId: number;
}

/** Reply of POST /api/tests, GET /api/tests/:testId and POST /api/tests/:testId/finish */
export interface TestResponse {
  id: string;
  mode: TestMode;
  topic: { slug: string; name: string };
  questions: TestQuestion[];
  /** null while the test is running */
  result: TestResult | null;
}

export interface TestQuestion {
  id: number;
  position: number;
  section: { name: string; color: string };
  text: string;
  code: string | null;
  options: { id: number; text: string }[];
  /** null = not answered */
  chosenOptionId: number | null;
  correctOptionId: number;
  explanation: string;
}

export interface TestResult {
  correct: number;
  total: number;
  sections: { name: string; color: string; correct: number; total: number }[];
}
