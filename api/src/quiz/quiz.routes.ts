import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db/db.ts';
import { answerQuestion, finishTest, getTest, retryIncorrect, startTest } from './quiz.service.ts';

// Reads and checks the request, calls the service, sends the reply.

const id = z.int32().positive();
const idInAddress = z.coerce.number().pipe(id);

const startTestBody = z.object({
  topicId: id,
  sectionId: id.nullable(),
  source: z.enum(['all', 'fresh', 'mistakes']),
  mode: z.enum(['practice', 'exam']),
});

const testParams = z.object({ testId: z.uuid() });
const answerParams = testParams.extend({ questionId: idInAddress });
const answerBody = z.object({ optionId: id });
const finishBody = z.object({
  answers: z.array(z.object({ questionId: id, optionId: id })).max(100),
});

export function quizRoutes(db: Db): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const body = startTestBody.parse(req.body);
    res.status(201).json(await startTest(db, res.locals.userId, body));
  });

  router.get('/:testId', async (req, res) => {
    const { testId } = testParams.parse(req.params);
    res.json(await getTest(db, res.locals.userId, testId));
  });

  router.put('/:testId/answers/:questionId', async (req, res) => {
    const { testId, questionId } = answerParams.parse(req.params);
    const { optionId } = answerBody.parse(req.body);
    await answerQuestion(db, res.locals.userId, { testId, questionId, optionId });
    res.status(204).end();
  });

  router.post('/:testId/finish', async (req, res) => {
    const { testId } = testParams.parse(req.params);
    const body = finishBody.parse(req.body);
    res.json(await finishTest(db, res.locals.userId, testId, body));
  });

  router.post('/:testId/retry', async (req, res) => {
    const { testId } = testParams.parse(req.params);
    res.status(201).json(await retryIncorrect(db, res.locals.userId, testId));
  });

  return router;
}
