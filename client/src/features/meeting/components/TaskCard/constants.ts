/** Высота списка задач в свёрнутой карточке: одинакова у всех. */
export const COLLAPSED_HEIGHT = 130;

/** id карточки для перетаскивания; у общих задач имени нет */
export const cardId = (assignee: string | null) => `card:${assignee ?? ''}`;
