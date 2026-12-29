import { Card } from '@/components/ui/Card';
import styles from './TaskList.module.css';

export function NoTasks() {
  return (
    <Card className={styles.empty}>
      <p className={styles.emptyTitle}>На этой встрече задачи не обсуждали</p>
      <p className={styles.emptyText}>Резюме можно скопировать или скачать.</p>
    </Card>
  );
}
