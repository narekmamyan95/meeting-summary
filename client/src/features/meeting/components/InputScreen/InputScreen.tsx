import { Header } from '@/components/ui/Header';
import type { SummaryState } from '../../model/summaryState';
import { Hero } from '../Hero';
import { MeetingForm } from '../MeetingForm';
import styles from './InputScreen.module.css';

interface Props {
  text: string;
  state: SummaryState;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
}

export function InputScreen(props: Props) {
  return (
    <>
      {/* мы уже на главной: только возвращаемся наверх, введённый текст не теряется */}
      <Header onHomeClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      <main className={styles.main}>
        <Hero />
        <MeetingForm {...props} />
      </main>
    </>
  );
}
