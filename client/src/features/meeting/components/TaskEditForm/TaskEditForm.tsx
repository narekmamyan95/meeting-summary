import type { Task } from '@meeting/shared';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { texts } from '@/texts';
import styles from './TaskEditForm.module.css';

interface Props {
  task: Task;
  onSave: (task: Task) => void;
  onCancel: () => void;
}

const FIELDS = [
  { name: 'title', label: texts.editForm.title },
  { name: 'assignee', label: texts.editForm.assignee },
  { name: 'deadline', label: texts.editForm.deadline },
] as const;

export function TaskEditForm({ task, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState({
    title: task.title,
    assignee: task.assignee ?? '',
    deadline: task.deadline ?? '',
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) return;

    onSave({
      id: task.id,
      title,
      assignee: draft.assignee.trim() || null,
      deadline: draft.deadline.trim() || null,
    });
  };

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
    >
      {FIELDS.map(({ name, label }) => (
        <label key={name} className={styles.label}>
          {label}
          <input
            className={styles.input}
            value={draft[name]}
            required={name === 'title'}
            autoFocus={name === 'title'}
            onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
          />
        </label>
      ))}
      <div className={styles.actions}>
        <Button type="submit">{texts.editForm.save}</Button>
        <Button variant="secondary" onClick={onCancel}>
          {texts.editForm.cancel}
        </Button>
      </div>
    </form>
  );
}
