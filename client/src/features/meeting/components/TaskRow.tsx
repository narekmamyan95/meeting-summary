import type { Task } from '@meeting/shared';
import type { ReactNode } from 'react';
import { CalendarIcon, GripIcon } from '../../../components/ui/Icons';
import styles from './TaskCard.module.css';

interface Props {
  task: Task;
  /** кнопка справа, например «изменить» */
  action?: ReactNode;
}

/** Содержимое строки задачи: одно и то же в карточке и в «призраке» при перетаскивании. */
export function TaskRow({ task, action }: Props) {
  return (
    <>
      <span className={styles.marker} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.grip}>
          <GripIcon />
        </span>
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
    </>
  );
}
