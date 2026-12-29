import { modelOutputSchema } from '@meeting/shared';
import { generateText, Output, type LanguageModel } from 'ai';
import { SYSTEM_PROMPT } from './prompt';
import type { LlmProvider } from './types';

/** Один адаптер на все настоящие модели: различается только объект model. */
export const createAiSdkProvider = (model: LanguageModel): LlmProvider => ({
  async summarize(text, signal) {
    const { output } = await generateText({
      model,
      instructions: SYSTEM_PROMPT,
      prompt: text,
      output: Output.object({ schema: modelOutputSchema }),
      maxRetries: 1,
      abortSignal: signal,
    });
    return output;
  },
});
