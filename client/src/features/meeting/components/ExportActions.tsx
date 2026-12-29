import { Button } from '../../../components/ui/Button';
import { CheckIcon, CopyIcon, DownloadIcon } from '../../../components/ui/Icons';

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
        {preparingPdf ? 'Готовим PDF…' : 'Скачать PDF'}
      </Button>
      <Button onClick={copy}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? 'Скопировано' : 'Скопировать'}
      </Button>
    </>
  );
}
