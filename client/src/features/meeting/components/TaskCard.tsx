import type { Task } from '@meeting/shared';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { CheckIcon, PencilIcon } from '../../../components/ui/Icons';
import type { TaskGroup } from '../model/groupTasks';
import { useState } from 'react';
import styles from './TaskCard.module.css';
import { TaskEditForm } from './TaskEditForm';

/** Сколько задач человека видно, пока карточка свёрнута. */
const VISIBLE_TASKS = 5;
const AVATAR_COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

interface Props {
  group: TaskGroup;
  colorIndex: number;
  editingId: string | null;
  expanded: boolean;
  onToggle: () => void;
  onEdit: (id: string | null) => void;
  onSave: (task: Task) => void;
}

export function TaskCard(props: Props) {
  const { group, colorIndex, editingId, expanded, onToggle, onEdit, onSave } = props;
  const { assignee, tasks } = group;
  const visible = expanded ? tasks : tasks.slice(0, VISIBLE_TASKS);
  const extra = tasks.length - VISIBLE_TASKS;
  // Карандаш в шапке: одну задачу открывает сразу, из нескольких даёт выбрать
  const [picking, setPicking] = useState(false);
  const single = tasks.length === 1 ? tasks[0] : undefined;

  return (
    <Card as="article" variant={assignee ? 'flat' : 'outlined'}>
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
        <h3 className={styles.name}>{assignee ?? 'Общие задачи'}</h3>
        <Button
          variant="icon"
          className={styles.edit}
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

      <ul className={styles.list}>
        {visible.map((task) => (
          <li key={task.id} className={styles.item}>
            {editingId === task.id ? (
              <TaskEditForm
                task={task}
                onSave={(updated) => {
                  setPicking(false);
                  onSave(updated);
                }}
                onCancel={() => onEdit(null)}
              />
            ) : (
              <>
                <div className={styles.text}>
                  <p className={styles.title}>{task.title}</p>
                  {task.deadline && <span className={styles.deadline}>{task.deadline}</span>}
                </div>
                {picking && !single && (
                  <Button
                    variant="icon"
                    title="Изменить"
                    aria-label={`Изменить задачу: ${task.title}`}
                    onClick={() => onEdit(task.id)}
                  >
                    <PencilIcon />
                  </Button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>

      {extra > 0 && (
        <Button
          variant="link"
          className={styles.toggle}
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded ? 'Свернуть' : `Показать ещё ${extra}`}
        </Button>
      )}
    </Card>
  );
}
