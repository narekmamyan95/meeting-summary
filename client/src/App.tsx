import { InputScreen } from './features/meeting/components/InputScreen';
import { ResultScreen } from './features/meeting/components/ResultScreen';
import { useSummary } from './features/meeting/hooks/useSummary';

export function App() {
  const meeting = useSummary();

  return meeting.state.status === 'success' ? (
    <ResultScreen
      result={meeting.state.result}
      onUpdateTask={meeting.updateTask}
      onReorderTasks={meeting.reorderTasks}
      onEditText={meeting.editText}
      onNewMeeting={meeting.startOver}
    />
  ) : (
    <InputScreen
      text={meeting.text}
      state={meeting.state}
      onTextChange={meeting.setText}
      onSubmit={meeting.submit}
    />
  );
}
