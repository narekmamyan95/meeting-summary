import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { SyntheticEvent } from 'react';
import { cardId, cardName } from './constants';

type Listener = (event: SyntheticEvent) => void;
type CardListeners = Partial<Record<'onMouseDown' | 'onTouchStart' | 'onKeyDown', Listener>>;

export function useCardDrag(assignee: string | null, disabled: boolean) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cardId(assignee), data: { name: cardName(assignee) }, disabled });

  const { onMouseDown, onTouchStart, onKeyDown } = (listeners ?? {}) as CardListeners;

  return {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    isDragging,
    style: { transform: CSS.Translate.toString(transform), transition },
    pointerListeners: { onMouseDown, onTouchStart },
    onKeyDown,
  };
}
