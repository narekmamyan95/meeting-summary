import type { MouseEvent, ReactNode } from 'react';
import { CheckCircleIcon } from '@/components/ui/Icons';
import styles from './Header.module.css';

interface Props {
  children?: ReactNode;
  /** что делать по клику на название; без него — обычный переход на главную */
  onHomeClick?: () => void;
}

export function Header({ children, onHomeClick }: Props) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Ctrl/⌘-клик и средняя кнопка открывают новую вкладку, как у обычной ссылки
    if (!onHomeClick || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) {
      return;
    }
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
