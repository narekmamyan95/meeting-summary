import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

interface Props extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'article';
  variant?: 'raised' | 'flat' | 'outlined';
}

export function Card({ as: Tag = 'div', variant = 'flat', className = '', ...props }: Props) {
  return <Tag className={`${styles.card} ${styles[variant]} ${className}`} {...props} />;
}
