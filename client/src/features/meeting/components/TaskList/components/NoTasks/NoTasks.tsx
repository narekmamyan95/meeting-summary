import { Card } from '@/components/ui/Card';
import { texts } from '@/texts';
import styles from './NoTasks.module.css';

export function NoTasks() {
  return (
    <Card className={styles.card}>
      <p className={styles.title}>{texts.result.noTasks}</p>
      <p className={styles.text}>{texts.result.noTasksHint}</p>
    </Card>
  );
}
