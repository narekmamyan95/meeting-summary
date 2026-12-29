import type { ButtonHTMLAttributes } from 'react';
import { cx } from '@/utils/cx';
import styles from './Button.module.css';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'link';
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: Props) {
  return <button type={type} className={cx(styles[variant], className)} {...props} />;
}
