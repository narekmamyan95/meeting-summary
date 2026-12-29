import type { Task } from '@meeting/shared';
import { Button } from '@/components/ui/Button';
import { CheckIcon, PencilIcon } from '@/components/ui/Icons';

interface Props {
  name: string;
  tasks: Task[];
  picking: boolean;
  onEditTask: (id: string) => void;
  onTogglePicking: () => void;
}

export function EditButton({ name, tasks, picking, onEditTask, onTogglePicking }: Props) {
  const [only] = tasks;

  if (tasks.length === 1 && only) {
    return (
      <Button
        variant="icon"
        title="Изменить"
        aria-label={`Изменить задачу: ${only.title}`}
        onClick={() => onEditTask(only.id)}
      >
        <PencilIcon />
      </Button>
    );
  }

  return (
    <Button
      variant="icon"
      title={picking ? 'Готово' : 'Изменить'}
      aria-label={`Изменить задачи: ${name}`}
      aria-pressed={picking}
      onClick={onTogglePicking}
    >
      {picking ? <CheckIcon /> : <PencilIcon />}
    </Button>
  );
}
