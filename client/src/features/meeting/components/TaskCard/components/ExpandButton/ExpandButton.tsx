import { Button } from '@/components/ui/Button';
import { ChevronDownIcon } from '@/components/ui/Icons';
import { texts } from '@/texts';
import { cx } from '@/utils/cx';
import styles from './ExpandButton.module.css';

interface Props {
  expanded: boolean;
  controls: string;
  onClick: () => void;
}

export function ExpandButton({ expanded, controls, onClick }: Props) {
  return (
    <Button variant="link" aria-expanded={expanded} aria-controls={controls} onClick={onClick}>
      {expanded ? texts.card.collapse : texts.card.expand}
      <span className={cx(styles.chevron, expanded && styles.up)}>
        <ChevronDownIcon />
      </span>
    </Button>
  );
}
