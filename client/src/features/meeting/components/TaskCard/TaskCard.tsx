import type { Task } from '@meeting/shared';
import { useId, useRef, useState } from 'react';
import { AvatarGroup } from '@/components/ui/AvatarGroup';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { PencilIcon } from '@/components/ui/Icons';
import { useOverflow } from '@/hooks/useOverflow';
import { texts } from '@/texts';
import { cx } from '@/utils/cx';
import { assigneeNames } from '../../model/assigneeNames';
import type { TaskGroup } from '../../model/groupTasks';
import { TaskEditForm } from '../TaskEditForm';
import { TaskListItem, TaskRow } from '../TaskRow';
import { COLLAPSED_HEIGHT, cardName } from './constants';
import { DragHandle } from './components/DragHandle';
import { EditButton } from './components/EditButton';
import { ExpandButton } from './components/ExpandButton';
import styles from './TaskCard.module.css';
import { useCardDrag } from './useCardDrag';

interface Props {
  group: TaskGroup;
  colorIndex: number;
  editingId: string | null;
  expanded: boolean;
  sorting: boolean;
  onToggle: () => void;
  onEdit: (id: string | null) => void;
  onSave: (task: Task) => void;
}

const scrollToTopIfHidden = (element: HTMLElement | null) => {
  if (element && element.getBoundingClientRect().top < 0) {
    element.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
};

export function TaskCard(props: Props) {
  const { group, colorIndex, editingId, expanded, sorting, onToggle, onEdit, onSave } = props;
  const { assignee, tasks } = group;
  const name = cardName(assignee);
  const names = assignee ? assigneeNames(assignee) : [];
  const [namesOpen, setNamesOpen] = useState(false);

  const [picking, setPicking] = useState(false);
  const editing = picking || tasks.some((task) => task.id === editingId);
  const open = expanded || editing;

  const bodyId = useId();
  const cardRef = useRef<HTMLElement>(null);
  const { ref: listRef, height, overflowing } = useOverflow<HTMLUListElement>(COLLAPSED_HEIGHT);
  const bodyHeight = open || !overflowing ? Math.max(height, COLLAPSED_HEIGHT) : COLLAPSED_HEIGHT;
  const drag = useCardDrag(assignee, editing);

  const toggleExpanded = () => {
    if (expanded) scrollToTopIfHidden(cardRef.current);
    onToggle();
  };

  const togglePicking = () => {
    if (picking) onEdit(null);
    setPicking(!picking);
  };

  const save = (task: Task) => {
    setPicking(false);
    onSave(task);
  };

  return (
    <Card
      ref={(node) => {
        cardRef.current = node;
        drag.setNodeRef(node);
      }}
      as="article"
      variant={assignee ? 'flat' : 'outlined'}
      className={cx(!assignee && styles.common, drag.isDragging && styles.lifted)}
      style={drag.style}
    >
      <div className={cx(styles.person, !editing && styles.draggable)} {...drag.pointerListeners}>
        {names.length === 1 && <AvatarGroup names={names} colorIndex={colorIndex} />}
        {names.length > 1 && (
          <AvatarGroup
            names={names}
            colorIndex={colorIndex}
            expanded={namesOpen}
            label={texts.card.allAssignees(names.join(', '))}
            onClick={() => setNamesOpen(!namesOpen)}
          />
        )}
        <h3 className={cx(styles.name, namesOpen && styles.nameOpen)} title={assignee ?? undefined}>
          {name}
        </h3>
        <span className={styles.count} aria-label={texts.card.taskCount(tasks.length)}>
          {tasks.length}
        </span>
        <DragHandle
          name={name}
          disabled={editing}
          attributes={drag.attributes}
          setRef={drag.setActivatorNodeRef}
          onKeyDown={drag.onKeyDown}
        />
        <EditButton
          name={name}
          tasks={tasks}
          picking={picking}
          onEditTask={onEdit}
          onTogglePicking={togglePicking}
        />
      </div>

      <div
        id={bodyId}
        className={cx(styles.body, !open && overflowing && styles.faded)}
        style={{ height: bodyHeight }}
      >
        <ul ref={listRef} className={styles.list}>
          {tasks.map((task) =>
            task.id === editingId ? (
              <TaskListItem key={task.id}>
                <TaskEditForm task={task} onSave={save} onCancel={() => onEdit(null)} />
              </TaskListItem>
            ) : (
              <TaskRow
                key={task.id}
                task={task}
                action={
                  picking && (
                    <IconButton
                      label={texts.card.editTask(task.title)}
                      tooltip={texts.card.edit}
                      icon={<PencilIcon />}
                      onClick={() => onEdit(task.id)}
                    />
                  )
                }
              />
            ),
          )}
        </ul>
      </div>

      <div className={styles.footer}>
        {overflowing && !editing && !sorting && (
          <ExpandButton expanded={expanded} controls={bodyId} onClick={toggleExpanded} />
        )}
      </div>
    </Card>
  );
}
