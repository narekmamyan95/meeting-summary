import { texts } from '@/texts';
import styles from './TasksHeader.module.css';

export function TasksHeader({ count }: { count: number }) {
  return (
    <div className={styles.header}>
      <h2 className={styles.title}>
        {texts.result.tasks}
        {count > 0 && ` · ${count}`}
      </h2>
      {count > 0 && (
        <p className={styles.hint}>
          <span className={styles.mouse}>{texts.result.dragHintMouse}</span>
          <span className={styles.touch}>{texts.result.dragHintTouch}</span>
        </p>
      )}
    </div>
  );
}
