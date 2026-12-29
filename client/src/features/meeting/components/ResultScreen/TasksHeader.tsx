import styles from './TasksHeader.module.css';

export function TasksHeader({ count }: { count: number }) {
  return (
    <div className={styles.header}>
      <h2 className={styles.title}>Задачи{count > 0 && ` · ${count}`}</h2>
      {count > 0 && (
        <p className={styles.hint}>
          <span className={styles.mouse}>Карточки можно перетаскивать за шапку</span>
          <span className={styles.touch}>Удерживайте шапку карточки, чтобы перетащить</span>
        </p>
      )}
    </div>
  );
}
