import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core';
import { texts } from '@/texts';

const nameOf = (data: unknown) => (data as { name?: string } | undefined)?.name ?? '';
const { picked, over, dropped, cancelled, instructions } = texts.dragAndDrop;

export const announcements: Announcements = {
  onDragStart: ({ active }) => picked(nameOf(active.data.current)),
  onDragOver: ({ active, over: target }) =>
    target && target.id !== active.id
      ? over(nameOf(active.data.current), nameOf(target.data.current))
      : undefined,
  onDragEnd: ({ active }) => dropped(nameOf(active.data.current)),
  onDragCancel: ({ active }) => cancelled(nameOf(active.data.current)),
};

export const screenReaderInstructions: ScreenReaderInstructions = { draggable: instructions };
