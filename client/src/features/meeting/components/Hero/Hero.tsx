import { TodoListIcon } from '@/components/ui/Icons';
import { texts } from '@/texts';
import styles from './Hero.module.css';

export function Hero() {
  return (
    <div className={styles.hero}>
      <TodoListIcon className={styles.icon} />
      <h1 className={styles.title}>
        {texts.hero.from}
        <br />
        <span>{texts.hero.to}</span>
      </h1>
    </div>
  );
}
