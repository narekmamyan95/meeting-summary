import type { HTMLAttributes, Ref } from 'react';
import styles from './Card.module.css';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article';
  variant?: 'raised' | 'flat' | 'outlined';
  ref?: Ref<HTMLElement>;
}

export function Card({ as: Tag = 'div', variant = 'flat', className = '', ref, ...props }: Props) {
  return (
    <Tag
      // div и article — оба HTMLElement; TypeScript не может сузить тип для динамического тега
      ref={ref as Ref<HTMLDivElement>}
      className={`${styles.card} ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
