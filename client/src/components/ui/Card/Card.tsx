import type { HTMLAttributes, Ref } from 'react';
import { cx } from '@/utils/cx';
import styles from './Card.module.css';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article';
  variant?: 'raised' | 'flat' | 'outlined';
  ref?: Ref<HTMLElement>;
}

export function Card({ as: Tag = 'div', variant = 'flat', className, ref, ...props }: Props) {
  return (
    <Tag
      // div and article are both HTMLElement, but TS cannot narrow a dynamic tag
      ref={ref as Ref<HTMLDivElement>}
      className={cx(styles.card, styles[variant], className)}
      {...props}
    />
  );
}
