import type { MouseEvent, ReactNode } from 'react';
import { CheckCircleIcon } from '@/components/ui/Icons';
import styles from './Header.module.css';

interface Props {
  title: string;
  homeLabel: string;
  onHomeClick?: () => void;
  children?: ReactNode;
}

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey;

export function Header({ title, homeLabel, onHomeClick, children }: Props) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHomeClick || !isPlainClick(event)) return;
    event.preventDefault();
    onHomeClick();
  };

  return (
    <header className={styles.header}>
      <a href="/" className={styles.brand} aria-label={homeLabel} onClick={handleClick}>
        <span className={styles.icon}>
          <CheckCircleIcon />
        </span>
        {title}
      </a>
      {children && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
