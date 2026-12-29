import cors from 'cors';
import express from 'express';
import type { Config } from './config';
import { createSummaryController } from './controllers/summaryController';
import { errorHandler } from './middleware/errorHandler';
import { createRateLimit } from './middleware/rateLimit';
import type { LlmProvider } from './providers/types';
import { createSummaryRouter } from './routes/summaryRoutes';
import { createSummaryService } from './services/summaryService';

/** Провайдер передаётся снаружи, поэтому в тестах его легко подменить. */
export const createApp = (config: Config, provider: LlmProvider) => {
  const app = express();
  const service = createSummaryService(provider, config.LLM_TIMEOUT_MS);

  app.disable('x-powered-by');
  app.use(cors({ origin: config.CLIENT_ORIGIN }));
  app.use(
    '/api',
    express.json({ limit: '512kb' }),
    createSummaryRouter(
      createRateLimit(config.RATE_LIMIT_PER_MINUTE),
      createSummaryController(service),
    ),
  );
  app.use(errorHandler);

  return app;
};
