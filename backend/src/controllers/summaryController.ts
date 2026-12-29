import { ERROR_MESSAGES, summaryRequestSchema } from '@meeting/shared';
import type { RequestHandler } from 'express';
import { AppError } from '../errors';
import type { SummaryService } from '../services/summaryService';

export const createSummaryController =
  (service: SummaryService): RequestHandler =>
  async (req, res) => {
    const parsed = summaryRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message;
      if (message === ERROR_MESSAGES.EMPTY_TEXT) throw new AppError('EMPTY_TEXT');
      if (message === ERROR_MESSAGES.TEXT_TOO_LONG) throw new AppError('TEXT_TOO_LONG');
      throw new AppError('INVALID_REQUEST');
    }

    res.json(await service.summarize(parsed.data.text));
  };
