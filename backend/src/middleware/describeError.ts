import { APICallError, NoObjectGeneratedError, RetryError } from 'ai';
import { ZodError } from 'zod';

const MAX_LENGTH = 300;

const shorten = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_LENGTH);

interface ErrorBody {
  error?: { message?: unknown; metadata?: { provider_name?: unknown; raw?: unknown } };
}

const providerMessage = (error: APICallError) => {
  try {
    const { error: body } = JSON.parse(error.responseBody ?? '') as ErrorBody;
    if (typeof body?.message !== 'string') return error.message;
    const provider = body.metadata?.provider_name;
    const raw = body.metadata?.raw;
    return [
      body.message,
      typeof provider === 'string' && `provider=${provider}`,
      typeof raw === 'string' && raw,
    ]
      .filter(Boolean)
      .join(' | ');
  } catch {
    return error.message;
  }
};

// never include the transcript, the model's answer or API keys
export function describeError(cause: unknown): string {
  const error = RetryError.isInstance(cause) ? cause.lastError : cause;

  if (APICallError.isInstance(error)) {
    return shorten(`APICallError status=${error.statusCode ?? '-'}: ${providerMessage(error)}`);
  }
  if (NoObjectGeneratedError.isInstance(error)) {
    return `NoObjectGeneratedError: the answer is not valid JSON (finish=${error.finishReason ?? '-'})`;
  }
  if (error instanceof ZodError) {
    const fields = error.issues.map((issue) => issue.path.join('.') || '(root)').join(', ');
    return shorten(`ZodError: the answer does not match the schema at ${fields}`);
  }
  if (error instanceof Error) return shorten(`${error.name}: ${error.message}`);
  return 'unknown';
}
