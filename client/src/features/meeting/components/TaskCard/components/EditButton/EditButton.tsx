import type { Task } from '@meeting/shared';
import { CheckIcon, PencilIcon } from '@/components/ui/Icons';
import { IconButton } from '@/components/ui/IconButton';
import { texts } from '@/texts';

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
      <IconButton
        label={texts.card.editTask(only.title)}
        tooltip={texts.card.edit}
        icon={<PencilIcon />}
        onClick={() => onEditTask(only.id)}
      />
    );
  }

  return (
    <IconButton
      label={texts.card.editTasks(name)}
      tooltip={picking ? texts.card.done : texts.card.edit}
      icon={picking ? <CheckIcon /> : <PencilIcon />}
      aria-pressed={picking}
      onClick={onTogglePicking}
    />
  );
}
