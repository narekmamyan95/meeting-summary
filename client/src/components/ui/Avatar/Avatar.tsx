import styles from './Avatar.module.css';

/** Мягкие фоны по кругу: у соседних людей разные цвета. */
const COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

interface Props {
  name: string;
  /** номер человека в списке, от него зависит цвет */
  colorIndex?: number;
}

/** Круг с первой буквой имени. Декоративный: имя рядом читается и так. */
export function Avatar({ name, colorIndex = 0 }: Props) {
  return (
    <span
      aria-hidden="true"
      className={styles.avatar}
      style={{ background: COLORS[colorIndex % COLORS.length] }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
