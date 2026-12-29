import {
  type Announcements,
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import type { Task } from '@meeting/shared';
import { useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { groupByAssignee, orderByGroup } from '../model/groupTasks';
import { cardId, TaskCard } from './TaskCard';
import styles from './TaskList.module.css';

interface Props {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onReorder: (tasks: Task[]) => void;
}

const nameOf = (data: unknown) => (data as { name?: string } | undefined)?.name ?? '';

const announcements: Announcements = {
  onDragStart: ({ active }) => `Карточка «${nameOf(active.data.current)}» взята.`,
  onDragOver: ({ active, over }) =>
    over && over.id !== active.id
      ? `Карточка «${nameOf(active.data.current)}» на месте карточки «${nameOf(over.data.current)}».`
      : undefined,
  onDragEnd: ({ active }) => `Карточка «${nameOf(active.data.current)}» перемещена.`,
  onDragCancel: ({ active }) =>
    `Перемещение отменено, «${nameOf(active.data.current)}» на прежнем месте.`,
};

export function TaskList({ tasks, onUpdate, onReorder }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // здесь, а не в карточке: после смены ответственного нужно раскрыть новую группу
  const [expanded, setExpanded] = useState<ReadonlySet<string | null>>(new Set());

  const sensors = useSensors(
    // небольшой сдвиг, чтобы обычный клик не начинал перетаскивание
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // на телефоне долгое нажатие, иначе нельзя прокрутить страницу
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  const groups = groupByAssignee(tasks);
  const ids = groups.map((group) => cardId(group.assignee));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Чтобы переместить карточку, нажмите пробел, выберите место стрелками и снова нажмите пробел. Escape отменяет.',
        },
      }}
      onDragStart={() => setDragging(true)}
      onDragCancel={() => setDragging(false)}
      onDragEnd={({ active, over }) => {
        setDragging(false);
        const from = ids.indexOf(String(active.id));
        const to = over ? ids.indexOf(String(over.id)) : -1;
        if (from < 0 || to < 0 || from === to) return;
        const order = arrayMove(
          groups.map((group) => group.assignee),
          from,
          to,
        );
        onReorder(orderByGroup(tasks, order));
      }}
    >
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <div className={styles.grid}>
          {groups.map((group, index) => (
            <TaskCard
              key={group.assignee ?? ''}
              group={group}
              colorIndex={index}
              editingId={editingId}
              expanded={expanded.has(group.assignee)}
              dragging={dragging}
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
      </SortableContext>
    </DndContext>
  );
}
