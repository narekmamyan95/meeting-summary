import { texts } from '@/texts';

export const COLLAPSED_HEIGHT = 130;

export const cardId = (assignee: string | null) => `card:${assignee ?? ''}`;

export const cardName = (assignee: string | null) => assignee ?? texts.card.commonTasks;
