import {
  closestCenter,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type { Task } from '@meeting/shared';
import { useState } from 'react';
import { type TaskGroup, orderByGroup } from '../../model/groupTasks';
import { cardId } from '../TaskCard';
import { announcements, screenReaderInstructions } from './announcements';

export function useCardSorting(
  tasks: Task[],
  groups: TaskGroup[],
  onReorder: (tasks: Task[]) => void,
) {
  const [sorting, setSorting] = useState(false);
  const ids = groups.map((group) => cardId(group.assignee));

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // long press on touch screens, so a swipe still scrolls the page
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setSorting(false);
    const from = ids.indexOf(String(active.id));
    const to = over ? ids.indexOf(String(over.id)) : -1;
    if (from < 0 || to < 0 || from === to) return;

    const order = arrayMove(
      groups.map((group) => group.assignee),
      from,
      to,
    );
    onReorder(orderByGroup(tasks, order));
  };

  return {
    ids,
    sorting,
    contextProps: {
      sensors,
      collisionDetection: closestCenter,
      accessibility: { announcements, screenReaderInstructions },
      onDragStart: () => setSorting(true),
      onDragCancel: () => setSorting(false),
      onDragEnd: handleDragEnd,
    },
  };
}
