import { modelOutputSchema } from '@meeting/shared';
import { generateText, Output, type LanguageModel } from 'ai';
import { SYSTEM_PROMPT } from './prompt';
import type { LlmProvider } from './types';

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
