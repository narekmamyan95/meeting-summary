import { Button } from '@/components/ui/Button';
import styles from './ErrorBanner.module.css';
import { AlertIcon } from '@/components/ui/Icons';

interface Props {
  title: string;
  message: string;
  onRetry: () => void;
}

export function ErrorBanner({ title, message, onRetry }: Props) {
  return (
    <div role="alert" className={styles.banner}>
      <AlertIcon />
      <div className={styles.text}>
        <strong>{title}</strong>
        <span>{message} Ваш текст сохранён.</span>
      </div>
      <Button className={styles.retry} onClick={onRetry}>
        Повторить
      </Button>
    </div>
  );
}
