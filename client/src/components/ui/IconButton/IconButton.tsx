import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cx } from '@/utils/cx';
import styles from './IconButton.module.css';

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string;
  tooltip?: string;
  icon: ReactNode;
}

export function IconButton({ label, tooltip, icon, className, ...props }: Props) {
  return (
    <button
      type="button"
      className={cx(styles.button, className)}
      aria-label={label}
      title={tooltip ?? label}
      {...props}
    >
      {icon}
    </button>
  );
}
