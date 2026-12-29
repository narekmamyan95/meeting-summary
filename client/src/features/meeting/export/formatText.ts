import type { SummaryResponse, Task } from '@meeting/shared';
import { texts } from '@/texts';

export const formatTaskMeta = (task: Task): string =>
  [task.assignee, task.deadline].filter(Boolean).join(' · ');

export function formatText({ summary, tasks }: SummaryResponse): string {
  const lines = tasks.map((task) => {
    const meta = formatTaskMeta(task);
    return meta ? `- ${task.title} (${meta})` : `- ${task.title}`;
  });

  return [
    texts.result.summary,
    summary,
    '',
    texts.result.tasks,
    ...(lines.length ? lines : [texts.result.noTasks]),
  ].join('\n');
}
