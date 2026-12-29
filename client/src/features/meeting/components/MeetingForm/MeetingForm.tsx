import { ERROR_MESSAGES, MAX_TEXT_LENGTH } from '@meeting/shared';
import type { FormEvent, KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { CheckCircleIcon } from '@/components/ui/Icons';
import { Spinner } from '@/components/ui/Spinner';
import { TextArea } from '@/components/ui/TextArea';
import { texts } from '@/texts';
import type { SummaryState } from '../../model/summaryState';
import styles from './MeetingForm.module.css';

interface Props {
  text: string;
  state: SummaryState;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
  onShowResult?: () => void;
}

export function MeetingForm({ text, state, onTextChange, onSubmit, onShowResult }: Props) {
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
          label={texts.form.label}
          placeholder={texts.form.placeholder}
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
            title={texts.form.errorTitle}
            message={`${state.message} ${texts.form.textSaved}`}
            retryLabel={texts.form.retry}
            onRetry={onSubmit}
          />
        ) : (
          <div className={styles.footer}>
            <span className={styles.hint}>
              {loading ? (
                texts.form.waiting
              ) : (
                <span className={styles.keys}>{texts.form.shortcut}</span>
              )}
            </span>
            <div className={styles.buttons}>
              {onShowResult && !loading && (
                <Button variant="secondary" onClick={onShowResult}>
                  {texts.form.backToResult}
                </Button>
              )}
              <Button type="submit" aria-busy={loading} disabled={loading}>
                {loading ? <Spinner /> : <CheckCircleIcon />}
                {loading ? texts.form.submitting : texts.form.submit}
              </Button>
            </div>
          </div>
        )}
      </form>
    </Card>
  );
}
