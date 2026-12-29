import type { SummaryResponse } from '@meeting/shared';
import { pdf } from '@react-pdf/renderer';
import { texts } from '@/texts';
import { SummaryPdf } from './SummaryPdf';

export async function downloadPdf(result: SummaryResponse): Promise<void> {
  const blob = await pdf(<SummaryPdf {...result} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), {
    href: url,
    download: texts.export.pdfFileName,
  });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
