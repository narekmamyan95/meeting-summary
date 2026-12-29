import { Button } from '@/components/ui/Button';
import { ChevronDownIcon } from '@/components/ui/Icons';
import styles from './ExpandButton.module.css';

interface Props {
  expanded: boolean;
  controls: string;
  onClick: () => void;
}

export function ExpandButton({ expanded, controls, onClick }: Props) {
  return (
    <Button variant="link" aria-expanded={expanded} aria-controls={controls} onClick={onClick}>
      {expanded ? 'Свернуть' : 'Показать полностью'}
      <span className={`${styles.chevron} ${expanded ? styles.up : ''}`}>
        <ChevronDownIcon />
      </span>
    </Button>
  );
}
