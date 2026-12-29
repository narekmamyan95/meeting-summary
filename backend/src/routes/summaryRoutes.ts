import { Router, type RequestHandler } from 'express';

export const createSummaryRouter = (...handlers: RequestHandler[]) => {
  const router = Router();
  router.post('/summary', ...handlers);
  return router;
};
