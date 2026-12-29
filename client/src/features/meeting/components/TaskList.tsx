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
          onEdit={setEditingId}
          onSave={(task) => {
            onUpdate(task);
            setEditingId(null);
          }}
        />
      ))}
    </div>
  );
}
