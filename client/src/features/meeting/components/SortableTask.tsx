import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@meeting/shared';
import type { ReactNode, RefObject } from 'react';
import styles from './TaskCard.module.css';

/** Что знает о себе каждая цель перетаскивания: и задача, и карточка. */
export interface DropData {
  type: 'task' | 'group';
  assignee: string | null;
  /** видимая часть карточки: задачи под затуханием не должны ловить курсор */
  bodyRef: RefObject<HTMLElement | null>;
}

interface Props {
  task: Task;
  disabled: boolean;
  bodyRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

export function SortableTask({ task, disabled, bodyRef, children }: Props) {
  const data: DropData = { type: 'task', assignee: task.assignee, bodyRef };
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: task.id,
    data,
    disabled,
  });

  return (
    <li
      ref={setNodeRef}
      className={`${styles.item} ${disabled ? '' : styles.draggable} ${isDragging ? styles.dragging : ''}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...attributes}
      aria-roledescription="перетаскиваемая задача"
      aria-label={task.title}
      {...listeners}
    >
      {children}
    </li>
  );
}
