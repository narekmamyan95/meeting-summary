import type { Task } from '@meeting/shared';
import type { ReactNode } from 'react';
import { CalendarIcon } from '@/components/ui/Icons';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import { texts } from '@/texts';
import styles from './TaskRow.module.css';

export function TaskListItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>;
}

interface Props {
  task: Task;
  action?: ReactNode;
}

export function TaskRow({ task, action }: Props) {
  return (
    <TaskListItem>
      <span className={styles.marker} aria-hidden="true">
        <span className={styles.dot} />
      </span>
      <div className={styles.text}>
        <p className={styles.title}>{task.title}</p>
        {task.deadline && (
          <p className={styles.deadline}>
            <CalendarIcon />
            <VisuallyHidden>{texts.card.deadline}</VisuallyHidden>
            {task.deadline}
          </p>
        )}
      </div>
      {action}
    </TaskListItem>
  );
}
