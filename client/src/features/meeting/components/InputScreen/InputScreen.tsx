import { Header } from '@/components/ui/Header';
import { texts } from '@/texts';
import type { SummaryState } from '../../model/summaryState';
import { Hero } from '../Hero';
import { MeetingForm } from '../MeetingForm';
import styles from './InputScreen.module.css';

interface Props {
  text: string;
  state: SummaryState;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
  onShowResult?: () => void;
}

export function InputScreen(props: Props) {
  return (
    <>
      <Header
        title={texts.app.name}
        homeLabel={texts.app.homeLink}
        onHomeClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />
      <main className={styles.main}>
        <Hero />
        <MeetingForm {...props} />
      </main>
    </>
  );
}
