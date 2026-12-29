import type { SummaryResponse, Task } from '@meeting/shared';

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
  | { type: 'reset' };

export const initialState: SummaryState = { status: 'idle', emptyError: false };

export function summaryReducer(state: SummaryState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case 'emptySubmitted':
      return { status: 'idle', emptyError: true };
    case 'requested':
      return { status: 'loading' };
    case 'succeeded':
      return { status: 'success', result: action.result };
    case 'failed':
      return { status: 'error', message: action.message };
    case 'taskUpdated':
      if (state.status !== 'success') return state;
      return {
        ...state,
        result: {
          ...state.result,
          tasks: state.result.tasks.map((t) => (t.id === action.task.id ? action.task : t)),
        },
      };
    case 'reset':
      return initialState;
  }
}
