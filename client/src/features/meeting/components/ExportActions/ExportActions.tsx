import { Button } from '@/components/ui/Button';
import { CheckIcon, CopyIcon, DownloadIcon } from '@/components/ui/Icons';
import { texts } from '@/texts';

interface Props {
  copied: boolean;
  preparingPdf: boolean;
  copy: () => void;
  downloadPdf: () => void;
}

export function ExportActions({ copied, preparingPdf, copy, downloadPdf }: Props) {
  return (
    <>
      <Button variant="secondary" onClick={downloadPdf} disabled={preparingPdf}>
        <DownloadIcon />
        {preparingPdf ? texts.export.pdfPreparing : texts.export.pdf}
      </Button>
      <Button onClick={copy}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? texts.export.copied : texts.export.copy}
      </Button>
    </>
  );
}
