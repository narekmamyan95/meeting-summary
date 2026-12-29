import styles from './Avatar.module.css';

const PALETTE_SIZE = 4;

interface Props {
  name: string;
  colorIndex?: number;
}

export function Avatar({ name, colorIndex = 0 }: Props) {
  return (
    <span
      aria-hidden="true"
      className={styles.avatar}
      style={{ background: `var(--color-avatar-${(colorIndex % PALETTE_SIZE) + 1})` }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
