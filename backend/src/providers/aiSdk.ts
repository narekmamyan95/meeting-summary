import { modelOutputSchema } from '@meeting/shared';
import type { SharedV4ProviderOptions } from '@ai-sdk/provider';
import {
  extractJsonMiddleware,
  generateText,
  Output,
  wrapLanguageModel,
  type LanguageModel,
} from 'ai';
import { SYSTEM_PROMPT, wrapTranscript } from './prompt';
import type { LlmProvider } from './types';

export const createAiSdkProvider = (
  model: LanguageModel,
  providerOptions?: SharedV4ProviderOptions,
): LlmProvider => {
  // some models wrap JSON in markdown code fences; the middleware strips them
  const jsonModel =
    typeof model === 'string'
      ? model
      : wrapLanguageModel({ model, middleware: extractJsonMiddleware() });

  return {
    async summarize(text, signal) {
      const { output } = await generateText({
        model: jsonModel,
        instructions: SYSTEM_PROMPT,
        prompt: wrapTranscript(text),
        output: Output.object({ schema: modelOutputSchema }),
        maxRetries: 1,
        abortSignal: signal,
        providerOptions,
      });
      return output;
    },
  };
};
