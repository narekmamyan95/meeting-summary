import styles from './Hero.module.css';

export function Hero() {
  return (
    <div className={styles.hero}>
      <svg
        className={styles.icon}
        viewBox="0 0 48 48"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 11l3.5 3.5L16 8M6 24l3.5 3.5L16 21" />
        <rect x="6.5" y="34.5" width="8" height="8" rx="2.5" />
        <path className={styles.lines} d="M23 12h19M23 25h19M23 38.5h12" />
      </svg>
      <h1 className={styles.title}>
        Из разговора
        <br />
        <span>в список дел</span>
      </h1>
    </div>
  );
}
