import { Card } from '@/components/ui/Card';
import { texts } from '@/texts';
import styles from './TaskList.module.css';

export function NoTasks() {
  return (
    <Card className={styles.empty}>
      <p className={styles.emptyTitle}>{texts.result.noTasks}</p>
      <p className={styles.emptyText}>{texts.result.noTasksHint}</p>
    </Card>
  );
}
