import { useState } from 'react';

type Assignee = string | null;

export function useExpandedCards() {
  const [expanded, setExpanded] = useState<ReadonlySet<Assignee>>(new Set());

  const toggle = (assignee: Assignee) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(assignee)) next.add(assignee);
      return next;
    });

  const expand = (assignee: Assignee) => setExpanded((current) => new Set(current).add(assignee));

  return { isExpanded: (assignee: Assignee) => expanded.has(assignee), toggle, expand };
}
