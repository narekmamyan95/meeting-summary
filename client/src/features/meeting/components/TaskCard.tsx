import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task } from '@meeting/shared';
import { useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { CheckIcon, ChevronDownIcon, PencilIcon } from '../../../components/ui/Icons';
import { useOverflow } from '../hooks/useOverflow';
import type { TaskGroup } from '../model/groupTasks';
import { type DropData, SortableTask } from './SortableTask';
import styles from './TaskCard.module.css';
import { TaskEditForm } from './TaskEditForm';
import { TaskRow } from './TaskRow';

/** Высота списка задач в свёрнутой карточке: одинакова у всех. */
const COLLAPSED_HEIGHT = 130;
const AVATAR_COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

export const groupDropId = (assignee: string | null) => `group:${assignee ?? ''}`;

interface Props {
  group: TaskGroup;
  colorIndex: number;
  editingId: string | null;
  expanded: boolean;
  /** над карточкой сейчас держат задачу */
  dropTarget: boolean;
  dragging: boolean;
  onToggle: () => void;
  onEdit: (id: string | null) => void;
  onSave: (task: Task) => void;
}

export function TaskCard(props: Props) {
  const { group, colorIndex, editingId, expanded, dropTarget, dragging } = props;
  const { onToggle, onEdit, onSave } = props;
  const { assignee, tasks } = group;
  // Карандаш в шапке: одну задачу открывает сразу, из нескольких даёт выбрать
  const [picking, setPicking] = useState(false);
  const single = tasks.length === 1 ? tasks[0] : undefined;
  const { ref, height, overflowing } = useOverflow<HTMLUListElement>(COLLAPSED_HEIGHT);
  const bodyId = useId();
  const cardRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // при правке карточка раскрывается сама, чтобы форму не обрезало
  const editing = picking || tasks.some((task) => task.id === editingId);
  const open = expanded || editing;
  const bodyHeight = open || !overflowing ? Math.max(height, COLLAPSED_HEIGHT) : COLLAPSED_HEIGHT;

  const dropData: DropData = { type: 'group', assignee, bodyRef };
  const { setNodeRef } = useDroppable({ id: groupDropId(assignee), data: dropData });

  const toggle = () => {
    // после сворачивания длинной карточки кнопка уезжает вверх: возвращаем карточку в кадр
    if (expanded) {
      const top = cardRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) cardRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    onToggle();
  };

  return (
    <Card
      ref={(node) => {
        cardRef.current = node;
        setNodeRef(node);
      }}
      as="article"
      variant={assignee ? 'flat' : 'outlined'}
      className={`${assignee ? '' : styles.common} ${dropTarget ? styles.dropTarget : ''}`}
    >
      <div className={styles.person}>
        {assignee && (
          <span
            aria-hidden="true"
            className={styles.avatar}
            style={{ background: AVATAR_COLORS[colorIndex % AVATAR_COLORS.length] }}
          >
            {assignee.charAt(0).toUpperCase()}
          </span>
        )}
        <h3 className={styles.name} title={assignee ?? undefined}>
          {assignee ?? 'Общие задачи'}
        </h3>
        <span className={styles.count} aria-label={`задач: ${tasks.length}`}>
          {tasks.length}
        </span>
        {tasks.length > 0 && (
          <Button
            variant="icon"
            className={styles.edit}
            title={picking && !single ? 'Готово' : 'Изменить'}
            aria-label={
              single
                ? `Изменить задачу: ${single.title}`
                : `Изменить задачи: ${assignee ?? 'общие'}`
            }
            aria-pressed={single ? undefined : picking}
            onClick={() => {
              if (single) return onEdit(single.id);
              if (picking) onEdit(null);
              setPicking(!picking);
            }}
          >
            {picking && !single ? <CheckIcon /> : <PencilIcon />}
          </Button>
        )}
      </div>

      <div
        ref={bodyRef}
        id={bodyId}
        className={`${styles.body} ${!open && overflowing ? styles.faded : ''}`}
        style={{ height: bodyHeight }}
      >
        <SortableContext
          items={tasks.map((task) => task.id)}
          strategy={verticalListSortingStrategy}
        >
          <ul ref={ref} className={styles.list}>
            {tasks.map((task) =>
              editingId === task.id ? (
                <li key={task.id} className={styles.item}>
                  <TaskEditForm
                    task={task}
                    onSave={(updated) => {
                      setPicking(false);
                      onSave(updated);
                    }}
                    onCancel={() => onEdit(null)}
                  />
                </li>
              ) : (
                <SortableTask key={task.id} task={task} disabled={editing} bodyRef={bodyRef}>
                  <TaskRow
                    task={task}
                    action={
                      picking &&
                      !single && (
                        <Button
                          variant="icon"
                          title="Изменить"
                          aria-label={`Изменить задачу: ${task.title}`}
                          onClick={() => onEdit(task.id)}
                        >
                          <PencilIcon />
                        </Button>
                      )
                    }
                  />
                </SortableTask>
              ),
            )}
            {tasks.length === 0 && <li className={styles.placeholder}>Перетащите задачу сюда</li>}
          </ul>
        </SortableContext>
      </div>

      {/* место под кнопку есть всегда, иначе карточки будут разной высоты */}
      <div className={styles.footer}>
        {overflowing && !editing && !dragging && (
          <Button variant="link" aria-expanded={expanded} aria-controls={bodyId} onClick={toggle}>
            {expanded ? 'Свернуть' : 'Показать полностью'}
            <span className={`${styles.chevron} ${expanded ? styles.up : ''}`}>
              <ChevronDownIcon />
            </span>
          </Button>
        )}
      </div>
    </Card>
  );
}
