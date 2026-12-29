import type { ReactNode } from 'react';
import styles from './VisuallyHidden.module.css';

/** Текст только для экранного диктора: на экране его не видно. */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={styles.hidden}>{children}</span>;
}
