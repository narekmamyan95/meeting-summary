import type { Task } from '@meeting/shared';
import type { ReactNode } from 'react';
import { CalendarIcon } from '@/components/ui/Icons';
import { VisuallyHidden } from '@/components/ui/VisuallyHidden';
import styles from './TaskRow.module.css';

/** Пункт списка задач с отступами и разделителем; внутри может быть строка или форма. */
export function TaskListItem({ children }: { children: ReactNode }) {
  return <li className={styles.item}>{children}</li>;
}

interface Props {
  task: Task;
  /** кнопка справа, например «изменить» */
  action?: ReactNode;
}

/** Строка задачи: точка, название, срок. */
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
            <VisuallyHidden>Срок: </VisuallyHidden>
            {task.deadline}
          </p>
        )}
      </div>
      {action}
    </TaskListItem>
  );
}
