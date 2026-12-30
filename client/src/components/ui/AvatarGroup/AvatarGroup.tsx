import { cx } from '@/utils/cx';
import { Avatar } from '../Avatar';
import styles from './AvatarGroup.module.css';

const MAX_VISIBLE = 2;

interface Props {
  names: readonly string[];
  colorIndex?: number;
}

export function AvatarGroup({ names, colorIndex = 0 }: Props) {
  const visible = names.slice(0, MAX_VISIBLE);
  const hidden = names.length - visible.length;

  return (
    <span aria-hidden="true" className={styles.group}>
      {visible.map((name, index) => (
        <span key={name} className={styles.item}>
          <Avatar name={name} colorIndex={colorIndex + index} />
        </span>
      ))}
      {hidden > 0 && <span className={cx(styles.item, styles.more)}>+{hidden}</span>}
    </span>
  );
}
