import { cx } from '@/utils/cx';
import { Avatar } from '../Avatar';
import styles from './AvatarGroup.module.css';

const MAX_VISIBLE = 2;

interface Props {
  names: readonly string[];
  colorIndex?: number;
  /** turns the group into a button, for example to show every name */
  onClick?: () => void;
  expanded?: boolean;
  label?: string;
}

export function AvatarGroup({ names, colorIndex = 0, onClick, expanded, label }: Props) {
  const visible = names.slice(0, MAX_VISIBLE);
  const hidden = names.length - visible.length;

  const circles = (
    <>
      {visible.map((name, index) => (
        <span key={name} className={styles.item}>
          <Avatar name={name} colorIndex={colorIndex + index} />
        </span>
      ))}
      {hidden > 0 && <span className={cx(styles.item, styles.more)}>+{hidden}</span>}
    </>
  );

  if (!onClick) {
    return (
      <span aria-hidden="true" className={styles.group}>
        {circles}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={cx(styles.group, styles.button)}
      aria-expanded={expanded}
      aria-label={label}
      onClick={onClick}
    >
      {circles}
    </button>
  );
}
