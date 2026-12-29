import type { SummaryResponse } from '@meeting/shared';
import { useEffect, useState } from 'react';
import { formatText } from '../export/formatText';

export function useExport(result: SummaryResponse) {
  const [notice, setNotice] = useState<{ message: string; copied: boolean } | null>(null);
  const [preparingPdf, setPreparingPdf] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatText(result));
      setNotice({ message: 'Итоги скопированы. Вставьте их в чат команды.', copied: true });
    } catch {
      setNotice({ message: 'Не удалось скопировать. Выделите текст вручную.', copied: false });
    }
  };

  const downloadPdf = async () => {
    setPreparingPdf(true);
    try {
      // @react-pdf is heavy, so it is loaded only on the first download
      const module = await import('../export/downloadPdf');
      await module.downloadPdf(result);
    } catch {
      setNotice({ message: 'Не удалось создать PDF. Попробуйте ещё раз.', copied: false });
    } finally {
      setPreparingPdf(false);
    }
  };

  return {
    copy,
    downloadPdf,
    preparingPdf,
    copied: notice?.copied ?? false,
    message: notice?.message ?? null,
  };
}
