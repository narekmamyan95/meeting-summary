import type { Task } from '@meeting/shared';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ApiError, requestSummary } from '../../../api/summaryApi';
import { initialState, summaryReducer } from '../model/summaryState';

export function useSummary() {
  const [text, setTextValue] = useState('');
  const [state, dispatch] = useReducer(summaryReducer, initialState);
  const request = useRef<AbortController | null>(null);

  // Уход со страницы отменяет незавершённый запрос.
  useEffect(() => () => request.current?.abort(), []);

  const setText = useCallback(
    (value: string) => {
      setTextValue(value);
      if (state.status === 'idle' && state.emptyError) dispatch({ type: 'reset' });
    },
    [state],
  );

  const submit = useCallback(async () => {
    if (!text.trim()) return dispatch({ type: 'emptySubmitted' });
    // ref меняется сразу, поэтому двойной клик не отправит второй запрос.
    if (request.current) return;

    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: 'requested' });

    try {
      const result = await requestSummary(text, controller.signal);
      if (!controller.signal.aborted) dispatch({ type: 'succeeded', result });
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof ApiError ? error.message : new ApiError('INTERNAL').message;
      dispatch({ type: 'failed', message });
    } finally {
      request.current = null;
    }
  }, [text]);

  return {
    text,
    state,
    setText,
    submit,
    updateTask: (task: Task) => dispatch({ type: 'taskUpdated', task }),
    reorderTasks: (tasks: Task[]) => dispatch({ type: 'tasksReordered', tasks }),
    editText: () => dispatch({ type: 'reset' }),
    startOver: () => {
      setTextValue('');
      dispatch({ type: 'reset' });
    },
  };
}
