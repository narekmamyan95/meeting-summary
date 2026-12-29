import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core';

const nameOf = (data: unknown) => (data as { name?: string } | undefined)?.name ?? '';

export const announcements: Announcements = {
  onDragStart: ({ active }) => `Карточка «${nameOf(active.data.current)}» взята.`,
  onDragOver: ({ active, over }) =>
    over && over.id !== active.id
      ? `Карточка «${nameOf(active.data.current)}» на месте карточки «${nameOf(over.data.current)}».`
      : undefined,
  onDragEnd: ({ active }) => `Карточка «${nameOf(active.data.current)}» перемещена.`,
  onDragCancel: ({ active }) =>
    `Перемещение отменено, «${nameOf(active.data.current)}» на прежнем месте.`,
};

export const screenReaderInstructions: ScreenReaderInstructions = {
  draggable:
    'Чтобы переместить карточку, нажмите пробел, выберите место стрелками и снова нажмите пробел. Escape отменяет.',
};
