import type { DraggableAttributes } from '@dnd-kit/core';
import type { KeyboardEventHandler } from 'react';
import { GripIcon } from '@/components/ui/Icons';
import { texts } from '@/texts';
import styles from './DragHandle.module.css';

interface Props {
  name: string;
  disabled: boolean;
  attributes: DraggableAttributes;
  setRef: (node: HTMLElement | null) => void;
  onKeyDown?: KeyboardEventHandler;
}

export function DragHandle({ name, disabled, attributes, setRef, onKeyDown }: Props) {
  return (
    <button
      ref={setRef}
      type="button"
      className={styles.handle}
      {...attributes}
      aria-roledescription={texts.card.movable}
      aria-label={texts.card.move(name)}
      title={texts.card.moveHint}
      disabled={disabled}
      onKeyDown={onKeyDown}
    >
      <GripIcon />
    </button>
  );
}
