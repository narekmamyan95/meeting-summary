import {
  type Announcements,
  type CollisionDetection,
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  type Over,
  pointerWithin,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Task } from '@meeting/shared';
import { useState } from 'react';
import { Card } from '../../../components/ui/Card';
import { groupByAssignee, groupOrder, orderByGroup } from '../model/groupTasks';
import { type MoveTarget, moveTask } from '../model/moveTask';
import type { DropData } from './SortableTask';
import { TaskCard } from './TaskCard';
import cardStyles from './TaskCard.module.css';
import styles from './TaskList.module.css';
import { TaskRow } from './TaskRow';

interface Props {
  tasks: Task[];
  onUpdate: (task: Task) => void;
  onReorder: (tasks: Task[]) => void;
}

interface DragState {
  id: string;
  /** было до начала: Escape возвращает всё как было */
  snapshot: Task[];
  /** порядок карточек на время перетаскивания */
  order: (string | null)[];
  over: string | null | undefined;
}

const dropData = (over: Over | null) => over?.data.current as DropData | undefined;

const targetOf = (over: Over | null): MoveTarget | null => {
  const data = dropData(over);
  if (!over || !data) return null;
  return { assignee: data.assignee, overId: data.type === 'task' ? String(over.id) : null };
};

const inside = (rect: DOMRect, x: number, y: number) =>
  x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

/**
 * Сначала то, что под курсором, иначе ближайшее (клавиатура).
 * Задача точнее карточки; задачи, спрятанные под затуханием, не считаются.
 */
const collision: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  const pool = hits.length ? hits : closestCorners(args);
  const point = args.pointerCoordinates;
  const task = pool.find((hit) => {
    const data = hit.data?.droppableContainer.data.current as DropData | undefined;
    if (data?.type !== 'task') return false;
    const body = data.bodyRef.current?.getBoundingClientRect();
    return !point || !body || inside(body, point.x, point.y);
  });
  return task ? [task] : pool.filter((hit) => hit.id.toString().startsWith('group:')).slice(0, 1);
};

const cardName = (assignee: string | null) => assignee ?? 'Общие задачи';

export function TaskList({ tasks, onUpdate, onReorder }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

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

  const expand = (assignee: string | null) =>
    setExpanded((current) => new Set(current).add(assignee));

  const titleOf = (id: string | number) => tasks.find((task) => task.id === id)?.title ?? '';

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Задача «${titleOf(active.id)}» взята.`,
    onDragOver: ({ over }) => {
      const data = dropData(over);
      return data ? `Над карточкой: ${cardName(data.assignee)}.` : 'Вне карточек.';
    },
    onDragEnd: ({ over }) => {
      const data = dropData(over);
      return data ? `Задача в карточке: ${cardName(data.assignee)}.` : 'Задача осталась на месте.';
    },
    onDragCancel: () => 'Перенос отменён, задача на прежнем месте.',
  };

  if (tasks.length === 0) {
    return (
      <Card className={styles.empty}>
        <p className={styles.emptyTitle}>На этой встрече задачи не обсуждали</p>
        <p className={styles.emptyText}>Резюме можно скопировать или скачать.</p>
      </Card>
    );
  }

  const active = drag && tasks.find((task) => task.id === drag.id);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collision}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable:
            'Чтобы перенести задачу, нажмите пробел, выберите место стрелками и снова нажмите пробел. Escape отменяет.',
        },
      }}
      onDragStart={({ active: item }) =>
        setDrag({ id: String(item.id), snapshot: tasks, order: groupOrder(tasks), over: undefined })
      }
      onDragOver={({ active: item, over }) => {
        const target = targetOf(over);
        setDrag((current) => current && { ...current, over: target?.assignee });
        const task = tasks.find((t) => t.id === item.id);
        // в чужую карточку переносим сразу, чтобы задачи раздвинулись под неё
        if (target && task && task.assignee !== target.assignee) {
          onReorder(moveTask(tasks, task.id, target));
        }
      }}
      onDragEnd={({ active: item, over }) => {
        if (!drag) return;
        const target = targetOf(over);
        const next = target ? moveTask(tasks, String(item.id), target) : tasks;
        onReorder(orderByGroup(next, drag.order));
        const before = drag.snapshot.find((t) => t.id === drag.id)?.assignee;
        if (target && target.assignee !== before) expand(target.assignee);
        setDrag(null);
      }}
      onDragCancel={() => {
        if (drag) onReorder(drag.snapshot);
        setDrag(null);
      }}
    >
      <div className={styles.grid}>
        {groupByAssignee(tasks, drag?.order).map((group, index) => (
          <TaskCard
            key={group.assignee ?? ''}
            group={group}
            colorIndex={index}
            editingId={editingId}
            expanded={expanded.has(group.assignee)}
            dragging={drag !== null}
            dropTarget={drag !== null && drag.over === group.assignee}
            onToggle={() => toggle(group.assignee)}
            onEdit={setEditingId}
            onSave={(task) => {
              if (task.assignee !== group.assignee) expand(task.assignee);
              onUpdate(task);
              setEditingId(null);
            }}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
        {active && (
          <div className={`${cardStyles.item} ${cardStyles.overlay}`}>
            <TaskRow task={active} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
