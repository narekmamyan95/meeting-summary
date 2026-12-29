import { ERROR_MESSAGES, MAX_TEXT_LENGTH } from '@meeting/shared';
import type { FormEvent, KeyboardEvent } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { ErrorBanner } from '../../../components/ui/ErrorBanner';
import { CheckCircleIcon } from '../../../components/ui/Icons';
import { Skeleton } from '../../../components/ui/Skeleton';
import { Spinner } from '../../../components/ui/Spinner';
import { TextArea } from '../../../components/ui/TextArea';
import type { SummaryState } from '../model/summaryState';
import styles from './MeetingForm.module.css';

interface Props {
  text: string;
  state: SummaryState;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
}

export function MeetingForm({ text, state, onTextChange, onSubmit }: Props) {
  const loading = state.status === 'loading';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <Card variant="raised">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <TextArea
          label="Вставьте расшифровку разговора"
          placeholder="Анна: макет отправлю в пятницу. Давид: тогда в понедельник начинаю вёрстку…"
          value={text}
          maxLength={MAX_TEXT_LENGTH}
          readOnly={loading}
          error={
            state.status === 'idle' && state.emptyError ? ERROR_MESSAGES.EMPTY_TEXT : undefined
          }
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        {state.status === 'error' ? (
          <ErrorBanner
            title="Не получилось составить итоги"
            message={state.message}
            onRetry={onSubmit}
          />
        ) : (
          <div className={styles.footer}>
            <span className={styles.hint}>
              {loading ? (
                'Обычно это занимает несколько секунд'
              ) : (
                <span className={styles.keys}>Запуск: Ctrl + Enter, на Mac ⌘ + Enter</span>
              )}
            </span>
            <Button type="submit" className={styles.submit} aria-busy={loading} disabled={loading}>
              {loading ? <Spinner /> : <CheckCircleIcon />}
              {loading ? 'Составляем итоги…' : 'Составить итоги'}
            </Button>
          </div>
        )}

        {loading && <Skeleton />}
      </form>
    </Card>
  );
}
