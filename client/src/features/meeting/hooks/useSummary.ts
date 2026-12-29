import type { Task } from '@meeting/shared';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { ApiError, requestSummary } from '@/api/summaryApi';
import { initialState, type SummaryState, summaryReducer } from '../model/summaryState';
import { summaryStorage } from '../model/summaryStorage';

const restoreState = (): SummaryState => {
  const saved = summaryStorage.load();
  return saved ? { status: 'success', ...saved } : initialState;
};

export function useSummary() {
  const [state, dispatch] = useReducer(summaryReducer, undefined, restoreState);
  const [text, setTextValue] = useState(() => (state.status === 'success' ? state.text : ''));
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    if (state.status === 'success') summaryStorage.save({ text: state.text, result: state.result });
    else summaryStorage.clear();
  }, [state]);

  const setText = useCallback(
    (value: string) => {
      setTextValue(value);
      if (state.status === 'idle' && state.emptyError) dispatch({ type: 'reset' });
    },
    [state],
  );

  const submit = useCallback(async (): Promise<boolean> => {
    if (!text.trim()) {
      dispatch({ type: 'emptySubmitted' });
      return false;
    }
    // a ref updates synchronously, so a double click cannot start a second request
    if (request.current) return false;

    const controller = new AbortController();
    request.current = controller;
    dispatch({ type: 'requested' });

    try {
      const result = await requestSummary(text, controller.signal);
      if (controller.signal.aborted) return false;
      dispatch({ type: 'succeeded', result, text });
      return true;
    } catch (error) {
      if (controller.signal.aborted) return false;
      const message = error instanceof ApiError ? error.message : new ApiError('INTERNAL').message;
      dispatch({ type: 'failed', message });
      return false;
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
    startOver: () => {
      setTextValue('');
      dispatch({ type: 'reset' });
    },
  };
}
