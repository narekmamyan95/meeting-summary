import { DndContext } from '@dnd-kit/core';
import { rectSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import type { Task } from '@meeting/shared';
import { useState } from 'react';
import { groupByAssignee } from '../../model/groupTasks';
import { TaskCard } from '../TaskCard';
import { NoTasks } from './components/NoTasks';
import styles from './TaskList.module.css';
import { useCardSorting } from './useCardSorting';
import { useExpandedCards } from './useExpandedCards';

interface Props {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onReorder: (tasks: Task[]) => void;
}

export function TaskList({ tasks, onUpdate, onReorder }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const cards = useExpandedCards();
  const groups = groupByAssignee(tasks);
  const { ids, sorting, contextProps } = useCardSorting(tasks, groups, onReorder);

  if (tasks.length === 0) return <NoTasks />;

  const save = (task: Task) => {
    cards.expand(task.assignee);
    onUpdate(task);
    setEditingId(null);
  };

  return (
    <DndContext {...contextProps}>
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <div className={styles.grid}>
          {groups.map((group, index) => (
            <TaskCard
              key={group.assignee ?? ''}
              group={group}
              colorIndex={index}
              editingId={editingId}
              expanded={cards.isExpanded(group.assignee)}
              sorting={sorting}
              onToggle={() => cards.toggle(group.assignee)}
              onEdit={setEditingId}
              onSave={save}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
