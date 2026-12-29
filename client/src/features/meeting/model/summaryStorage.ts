import { summaryResponseSchema } from '@meeting/shared';
import { z } from 'zod';

const KEY = 'meeting-summary:last-result';

const savedSummarySchema = z.object({
  text: z.string(),
  result: summaryResponseSchema,
});

export type SavedSummary = z.infer<typeof savedSummarySchema>;
type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function createSummaryStorage(storage: KeyValueStorage | undefined) {
  const clear = () => {
    try {
      storage?.removeItem(KEY);
    } catch {
      return;
    }
  };

  const load = (): SavedSummary | null => {
    try {
      const raw = storage?.getItem(KEY);
      if (!raw) return null;
      const parsed = savedSummarySchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    } catch {
      clear();
      return null;
    }
    clear();
    return null;
  };

  const save = (summary: SavedSummary): boolean => {
    try {
      storage?.setItem(KEY, JSON.stringify(summary));
      return storage !== undefined;
    } catch {
      clear();
      return false;
    }
  };

  return { load, save, clear };
}

const sessionStorageOrNothing = () => {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
};

export const summaryStorage = createSummaryStorage(
  typeof window === 'undefined' ? undefined : sessionStorageOrNothing(),
);
