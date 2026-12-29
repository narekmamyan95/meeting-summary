import type { SummaryResponse, Task } from '@meeting/shared';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { Toast } from '@/components/ui/Toast';
import { texts } from '@/texts';
import { useExport } from '../../hooks/useExport';
import { ExportActions } from '../ExportActions';
import styles from './ResultScreen.module.css';
import { TaskList } from '../TaskList';
import { TasksHeader } from './components/TasksHeader';

interface Props {
  result: SummaryResponse;
  onUpdateTask: (task: Task) => void;
  onReorderTasks: (tasks: Task[]) => void;
  onEditText: () => void;
  onNewMeeting: () => void;
}

export function ResultScreen(props: Props) {
  const { result, onUpdateTask, onReorderTasks, onEditText, onNewMeeting } = props;
  const exporter = useExport(result);

  return (
    <>
      <Header title={texts.app.name} homeLabel={texts.app.homeLink} onHomeClick={onEditText}>
        <Button variant="secondary" onClick={onNewMeeting}>
          {texts.result.newMeeting}
        </Button>
        <div className={styles.headerExport}>
          <ExportActions {...exporter} />
        </div>
      </Header>

      <main className={styles.main}>
        <section className={styles.summary}>
          <h2 className={styles.eyebrow}>{texts.result.summary}</h2>
          <p className={styles.lead}>{result.summary}</p>
        </section>

        <section className={styles.tasks}>
          <TasksHeader count={result.tasks.length} />
          <TaskList tasks={result.tasks} onUpdate={onUpdateTask} onReorder={onReorderTasks} />
        </section>

        <div className={styles.back}>
          <Button variant="secondary" onClick={onEditText}>
            {texts.result.editText}
          </Button>
        </div>
      </main>

      <div className={styles.bottomBar}>
        <ExportActions {...exporter} />
      </div>
      <Toast message={exporter.message} />
    </>
  );
}
