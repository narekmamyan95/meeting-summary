import styles from './Avatar.module.css';

const COLORS = ['#e6eefc', '#f0e6fc', '#e3f5ec', '#fdf0dc'];

interface Props {
  name: string;
  colorIndex?: number;
}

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
