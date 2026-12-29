import type { SummaryResponse } from '@meeting/shared';
import { useEffect, useState } from 'react';
import { texts } from '@/texts';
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
      setNotice({ message: texts.export.copiedNotice, copied: true });
    } catch {
      setNotice({ message: texts.export.copyFailed, copied: false });
    }
  };

  const downloadPdf = async () => {
    setPreparingPdf(true);
    try {
      // @react-pdf is heavy, so it is loaded only on the first download
      const module = await import('../export/downloadPdf');
      await module.downloadPdf(result);
    } catch {
      setNotice({ message: texts.export.pdfFailed, copied: false });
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
