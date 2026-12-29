import type { Task } from '@meeting/shared';
import { useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { groupByAssignee } from '../model/groupTasks';
import { TaskCard } from './TaskCard';
import styles from './TaskList.module.css';

interface Props {
  tasks: Task[];
  onUpdate: (task: Task) => void;
}

export function TaskList({ tasks, onUpdate }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);

  // здесь, а не в карточке: после смены ответственного нужно раскрыть новую группу
  const [expanded, setExpanded] = useState<ReadonlySet<string | null>>(new Set());

  const toggle = (assignee: string | null) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(assignee)) next.add(assignee);
      return next;
    });

  if (tasks.length === 0) {
    return (
      <Card className={styles.empty}>
        <p className={styles.emptyTitle}>На этой встрече задачи не обсуждали</p>
        <p className={styles.emptyText}>Резюме можно скопировать или скачать.</p>
      </Card>
    );
  }

  return (
    <div className={styles.grid}>
      {groupByAssignee(tasks).map((group, index) => (
        <TaskCard
          key={group.assignee ?? ''}
          group={group}
          colorIndex={index}
          editingId={editingId}
          expanded={expanded.has(group.assignee)}
          onToggle={() => toggle(group.assignee)}
          onEdit={setEditingId}
          onSave={(task) => {
            if (task.assignee !== group.assignee) {
              setExpanded((current) => new Set(current).add(task.assignee));
            }
            onUpdate(task);
            setEditingId(null);
          }}
        />
      ))}
    </div>
  );
}
