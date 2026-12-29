import type { MouseEvent, ReactNode } from 'react';
import { CheckCircleIcon } from '@/components/ui/Icons';
import styles from './Header.module.css';

interface Props {
  children?: ReactNode;
  onHomeClick?: () => void;
}

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey;

export function Header({ children, onHomeClick }: Props) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHomeClick || !isPlainClick(event)) return;
    event.preventDefault();
    onHomeClick();
  };

  return (
    <header className={styles.header}>
      <a
        href="/"
        className={styles.brand}
        aria-label="Итоги встречи — на главную"
        onClick={handleClick}
      >
        <span className={styles.icon}>
          <CheckCircleIcon />
        </span>
        Итоги встречи
      </a>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
