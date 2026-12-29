import styles from './Toast.module.css';

/** role="status" всегда в DOM, чтобы экранный диктор прочитал новое сообщение. */
export function Toast({ message }: { message: string | null }) {
  return (
    <div role="status" className={styles.region}>
      {message && <p className={styles.toast}>{message}</p>}
    </div>
  );
}
