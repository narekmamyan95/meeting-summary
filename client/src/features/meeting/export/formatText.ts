import type { SummaryResponse, Task } from '@meeting/shared';

/** «Давид · до 8 января» — только то, что действительно названо. */
export const formatTaskMeta = (task: Task): string =>
  [task.assignee, task.deadline].filter(Boolean).join(' · ');

export function formatText({ summary, tasks }: SummaryResponse): string {
  const lines = tasks.map((task) => {
    const meta = formatTaskMeta(task);
    return meta ? `- ${task.title} (${meta})` : `- ${task.title}`;
  });

  return [
    'Краткое резюме',
    summary,
    '',
    'Задачи',
    ...(lines.length ? lines : ['На этой встрече задачи не обсуждали']),
  ].join('\n');
}
