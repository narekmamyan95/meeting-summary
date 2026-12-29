import styles from './Skeleton.module.css';

const WIDTHS = ['40%', '100%', '72%'];

export function Skeleton() {
  return (
    <div className={styles.skeleton} aria-hidden="true">
      {WIDTHS.map((width) => (
        <span key={width} className={styles.line} style={{ width }} />
      ))}
    </div>
  );
}
