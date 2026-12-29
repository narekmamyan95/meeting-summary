import type { ReactNode } from 'react';
import styles from './Header.module.css';
import { CheckCircleIcon } from './Icons';

export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className={styles.header}>
      <span className={styles.brand}>
        <span className={styles.icon}>
          <CheckCircleIcon />
        </span>
        Итоги встречи
      </span>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
