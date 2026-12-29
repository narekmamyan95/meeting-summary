import { Button } from '@/components/ui/Button';
import { AlertIcon } from '@/components/ui/Icons';
import styles from './ErrorBanner.module.css';

interface Props {
  title: string;
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function ErrorBanner({ title, message, retryLabel, onRetry }: Props) {
  return (
    <div role="alert" className={styles.banner}>
      <AlertIcon />
      <div className={styles.text}>
        <strong>{title}</strong>
        <span>{message}</span>
      </div>
      <Button className={styles.retry} onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  );
}
