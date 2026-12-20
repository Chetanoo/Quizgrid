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

/** POST /api/session. The reply has no body, only a cookie. */
export interface LoginRequest {
  password: string;
}

/** GET /api/session */
export interface SessionResponse {
  name: string;
}

/** GET /api/topics */
export interface TopicSummary {
  id: number;
  slug: string;
  name: string;
  sections: SectionSummary[];
}

/** GET /api/topics/:slug */
export interface TopicResponse extends TopicSummary {
  /** How many questions a test has at most */
  testLength: { section: number; mix: number };
  /** The newest test of this user, if it is not finished */
  unfinishedTest: UnfinishedTest | null;
}

export interface UnfinishedTest {
  id: string;
  mode: TestMode;
  /** null = a mix of all sections */
  section: { name: string; color: string } | null;
  /** Always 0 for an exam: its answers are only on the device of the user */
  answered: number;
  total: number;
}

export interface SectionSummary {
  id: number;
  name: string;
  /** A few words about what is inside */
  description: string;
  color: string;
  hasGuide: boolean;
  total: number;
  /** Never answered by this user. */
  fresh: number;
  /** The latest answer of this user was wrong. */
  mistakes: number;
}

/** GET /api/topics/:slug/guides/:sectionId */
export interface GuideResponse {
  topic: { slug: string; name: string };
  section: GuideSection;
  /** Markdown */
  text: string;
  /** All sections of this topic that have a guide */
  sections: GuideSection[];
}

export interface GuideSection {
  id: number;
  name: string;
  color: string;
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

/** Reply of POST /api/tests, POST /api/tests/:testId/retry, GET /api/tests/:testId and POST /api/tests/:testId/finish */
export interface TestResponse {
  id: string;
  mode: TestMode;
  topic: { slug: string; name: string };
  /** null = a mix of all sections */
  section: { id: number; name: string } | null;
  questions: TestQuestion[];
  /** null while the test is running */
  result: TestResult | null;
}

export interface TestQuestion {
  id: number;
  position: number;
  section: { name: string; color: string; position: number };
  text: string;
  code: string | null;
  options: { id: number; text: string }[];
  /** null = not answered */
  chosenOptionId: number | null;
  /** null while an exam is running, so nobody can look it up in the browser */
  solution: Solution | null;
}

export interface Solution {
  correctOptionId: number;
  explanation: string;
  /** Where the guide explains it. null = there is no guide yet */
  guide: { sectionId: number; heading: string } | null;
}

/** POST /api/tests/:testId/finish */
export interface FinishTestRequest {
  /** Only for exams. Practice answers are saved one by one. */
  answers: { questionId: number; optionId: number }[];
}

export interface TestResult {
  correct: number;
  total: number;
  sections: { name: string; color: string; correct: number; total: number }[];
}
