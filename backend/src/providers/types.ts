import type { ModelOutput } from '@meeting/shared';

export interface LlmProvider {
  summarize(text: string, signal: AbortSignal): Promise<ModelOutput>;
}
