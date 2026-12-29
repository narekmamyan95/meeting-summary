import { TodoListIcon } from '@/components/ui/Icons';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <div className={styles.hero}>
      <TodoListIcon className={styles.icon} />
      <h1 className={styles.title}>
        Из разговора
        <br />
        <span>в список дел</span>
      </h1>
    </div>
  );
}
