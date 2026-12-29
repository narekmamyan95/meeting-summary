import type { ModelOutput } from '@meeting/shared';

/** Всё, что сервису нужно знать о модели. */
export interface LlmProvider {
  summarize(text: string, signal: AbortSignal): Promise<ModelOutput>;
}
