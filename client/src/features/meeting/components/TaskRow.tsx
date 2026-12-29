import type { Task } from '@meeting/shared';
import type { ReactNode } from 'react';
import { CalendarIcon } from '../../../components/ui/Icons';
import styles from './TaskCard.module.css';

interface Props {
  task: Task;
  /** кнопка справа, например «изменить» */
  action?: ReactNode;
}

/** Строка задачи: точка, название, срок. */
export function TaskRow({ task, action }: Props) {
  return (
    <li className={styles.item}>
      <span className={styles.marker} aria-hidden="true">
        <span className={styles.dot} />
      </span>
      <div className={styles.text}>
        <p className={styles.title}>{task.title}</p>
        {task.deadline && (
          <p className={styles.deadline}>
            <CalendarIcon />
            <span className={styles.srOnly}>Срок: </span>
            {task.deadline}
          </p>
        )}
      </div>
      {action}
    </li>
  );
}
