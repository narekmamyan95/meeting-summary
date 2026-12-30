// the model lists several assignees in one field: "Ани, Нина", "Ани и Нина" or "Ann and David"
const SEPARATOR = /\s*(?:,|;|&|\s+(?:и|and)\s+)\s*/i;

export const assigneeNames = (assignee: string) => [
  ...new Set(
    assignee
      .split(SEPARATOR)
      .map((name) => name.trim())
      .filter(Boolean),
  ),
];
