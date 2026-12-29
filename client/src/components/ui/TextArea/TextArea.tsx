import { useId, type TextareaHTMLAttributes } from 'react';
import { AlertIcon } from '@/components/ui/Icons';
import styles from './TextArea.module.css';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function TextArea({ label, error, ...props }: Props) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <textarea
        id={id}
        className={styles.textarea}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className={styles.error}>
          <AlertIcon />
          {error}
        </p>
      )}
    </div>
  );
}
