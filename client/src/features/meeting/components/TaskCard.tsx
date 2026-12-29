import type { Task } from '@meeting/shared';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import type { TaskGroup } from '../model/groupTasks';
import styles from './TaskCard.module.css';
import { TaskEditForm } from './TaskEditForm';

const AVATAR_COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

interface Props {
  group: TaskGroup;
  colorIndex: number;
  editingId: string | null;
  onEdit: (id: string | null) => void;
  onSave: (task: Task) => void;
}

export function TaskCard({ group, colorIndex, editingId, onEdit, onSave }: Props) {
  const { assignee, tasks } = group;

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
      </div>

      <ul className={styles.list}>
        {tasks.map((task) => (
          <li key={task.id} className={styles.item}>
            {editingId === task.id ? (
              <TaskEditForm task={task} onSave={onSave} onCancel={() => onEdit(null)} />
            ) : (
              <>
                <p className={styles.title}>{task.title}</p>
                {task.deadline && <span className={styles.deadline}>{task.deadline}</span>}
                <Button
                  variant="link"
                  aria-label={`Изменить задачу: ${task.title}`}
                  onClick={() => onEdit(task.id)}
                >
                  Изменить
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
