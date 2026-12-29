import type { SummaryResponse, Task } from '@meeting/shared';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/ui/Header';
import { Toast } from '@/components/ui/Toast';
import { useExport } from '../../hooks/useExport';
import { ExportActions } from '../ExportActions';
import styles from './ResultScreen.module.css';
import { TaskList } from '../TaskList';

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
      {/* название ведёт на главную; текст встречи сохраняется, как у «Изменить текст» */}
      <Header onHomeClick={onEditText}>
        <Button variant="secondary" onClick={onNewMeeting}>
          Новая встреча
        </Button>
        <div className={styles.headerExport}>
          <ExportActions {...exporter} />
        </div>
      </Header>

      <main className={styles.main}>
        <section className={styles.summary}>
          <h2 className={styles.eyebrow}>Краткое резюме</h2>
          <p className={styles.lead}>{result.summary}</p>
        </section>

        <section className={styles.tasks}>
          <div className={styles.tasksHead}>
            <h2 className={styles.title}>
              Задачи{result.tasks.length > 0 && ` · ${result.tasks.length}`}
            </h2>
            {result.tasks.length > 0 && (
              <p className={styles.dragHint}>
                <span className={styles.hintMouse}>Карточки можно перетаскивать за шапку</span>
                <span className={styles.hintTouch}>
                  Удерживайте шапку карточки, чтобы перетащить
                </span>
              </p>
            )}
          </div>
          <TaskList tasks={result.tasks} onUpdate={onUpdateTask} onReorder={onReorderTasks} />
        </section>

        <div className={styles.back}>
          <Button variant="secondary" onClick={onEditText}>
            Изменить текст
          </Button>
        </div>
      </main>

      {/* На телефоне экспорт закреплён внизу, под большим пальцем */}
      <div className={styles.bottomBar}>
        <ExportActions {...exporter} />
      </div>
      <Toast message={exporter.message} />
    </>
  );
}
