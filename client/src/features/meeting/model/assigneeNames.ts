// the model lists several assignees in one field: "Ани, Нина" or "Ани и Нина"
const SEPARATOR = /\s*(?:,|;|&|\s+и\s+)\s*/;

export const assigneeNames = (assignee: string) => [
  ...new Set(
    assignee
      .split(SEPARATOR)
      .map((name) => name.trim())
      .filter(Boolean),
  ),
];
