import type { SummaryResponse, Task } from '@meeting/shared';
import { groupOrder, initialOrder, orderByGroup } from './groupTasks';

/** Размеченное объединение: «загрузка и ошибка одновременно» записать нельзя. */
export type SummaryState =
  | { status: 'idle'; emptyError: boolean }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; result: SummaryResponse };

export type SummaryAction =
  | { type: 'emptySubmitted' }
  | { type: 'requested' }
  | { type: 'succeeded'; result: SummaryResponse }
  | { type: 'failed'; message: string }
  | { type: 'taskUpdated'; task: Task }
  | { type: 'tasksReordered'; tasks: Task[] }
  | { type: 'reset' };

/**
 * Карточки остаются на местах. Новый человек появляется перед общими задачами,
 * а задача уходит в конец его карточки.
 */
function keepOrder(tasks: readonly Task[], assignee: string | null) {
  const order = groupOrder(tasks);
  if (order.includes(assignee)) return order;
  const common = order.indexOf(null);
  return common < 0 ? [...order, assignee] : order.toSpliced(common, 0, assignee);
}

export const initialState: SummaryState = { status: 'idle', emptyError: false };

export function summaryReducer(state: SummaryState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case 'emptySubmitted':
      return { status: 'idle', emptyError: true };
    case 'requested':
      return { status: 'loading' };
    case 'succeeded':
      return {
        status: 'success',
        result: {
          ...action.result,
          tasks: orderByGroup(action.result.tasks, initialOrder(action.result.tasks)),
        },
      };
    case 'failed':
      return { status: 'error', message: action.message };
    case 'taskUpdated': {
      if (state.status !== 'success') return state;
      const tasks = state.result.tasks.map((t) => (t.id === action.task.id ? action.task : t));
      return {
        ...state,
        result: {
          ...state.result,
          tasks: orderByGroup(tasks, keepOrder(state.result.tasks, action.task.assignee)),
        },
      };
    }
    case 'tasksReordered':
      if (state.status !== 'success') return state;
      return { ...state, result: { ...state.result, tasks: action.tasks } };
    case 'reset':
      return initialState;
  }
}
