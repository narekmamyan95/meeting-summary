import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@meeting/shared';
import { type SyntheticEvent, useId, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { CheckIcon, ChevronDownIcon, GripIcon, PencilIcon } from '../../../components/ui/Icons';
import { useOverflow } from '../hooks/useOverflow';
import type { TaskGroup } from '../model/groupTasks';
import styles from './TaskCard.module.css';
import { TaskEditForm } from './TaskEditForm';
import { TaskRow } from './TaskRow';

/** Высота списка задач в свёрнутой карточке: одинакова у всех. */
const COLLAPSED_HEIGHT = 130;
const AVATAR_COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

/** id карточки для перетаскивания; у общих задач имени нет */
export const cardId = (assignee: string | null) => `card:${assignee ?? ''}`;

interface Props {
  group: TaskGroup;
  colorIndex: number;
  editingId: string | null;
  expanded: boolean;
  /** сейчас перетаскивают какую-то карточку */
  dragging: boolean;
  onToggle: () => void;
  onEdit: (id: string | null) => void;
  onSave: (task: Task) => void;
}

export function TaskCard(props: Props) {
  const { group, colorIndex, editingId, expanded, dragging } = props;
  const { onToggle, onEdit, onSave } = props;
  const { assignee, tasks } = group;
  // Карандаш в шапке: одну задачу открывает сразу, из нескольких даёт выбрать
  const [picking, setPicking] = useState(false);
  const single = tasks.length === 1 ? tasks[0] : undefined;
  const { ref, height, overflowing } = useOverflow<HTMLUListElement>(COLLAPSED_HEIGHT);
  const bodyId = useId();
  const cardRef = useRef<HTMLElement>(null);
  // при правке карточка раскрывается сама, чтобы форму не обрезало
  const editing = picking || tasks.some((task) => task.id === editingId);
  const open = expanded || editing;
  const bodyHeight = open || !overflowing ? Math.max(height, COLLAPSED_HEIGHT) : COLLAPSED_HEIGHT;

  const name = assignee ?? 'Общие задачи';
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cardId(assignee), data: { name }, disabled: editing });
  // библиотека отдаёт слушатели как Record<string, Function>; берём только нужные
  const { onMouseDown, onTouchStart, onKeyDown } = (listeners ?? {}) as Partial<
    Record<'onMouseDown' | 'onTouchStart' | 'onKeyDown', (event: SyntheticEvent) => void>
  >;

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
      className={`${assignee ? '' : styles.common} ${isDragging ? styles.lifted : ''}`}
      style={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
    >
      {/* за шапку карточку можно перетащить мышью или долгим нажатием пальцем */}
      <div
        className={`${styles.person} ${editing ? '' : styles.handleArea}`}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
      >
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
          {name}
        </h3>
        <span className={styles.count} aria-label={`задач: ${tasks.length}`}>
          {tasks.length}
        </span>
        {/* «ручка» для клавиатуры и подсказка, что карточку можно двигать */}
        <button
          ref={setActivatorNodeRef}
          type="button"
          className={styles.handle}
          {...attributes}
          aria-roledescription="перемещаемая карточка"
          aria-label={`Переместить карточку: ${name}`}
          title="Перетащите, чтобы поменять порядок"
          disabled={editing}
          onKeyDown={onKeyDown}
        >
          <GripIcon />
        </button>
        <Button
          variant="icon"
          title={picking && !single ? 'Готово' : 'Изменить'}
          aria-label={
            single ? `Изменить задачу: ${single.title}` : `Изменить задачи: ${assignee ?? 'общие'}`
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
      </div>

      <div
        id={bodyId}
        className={`${styles.body} ${!open && overflowing ? styles.faded : ''}`}
        style={{ height: bodyHeight }}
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
              <TaskRow
                key={task.id}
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
            ),
          )}
        </ul>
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
