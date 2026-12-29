import { InputScreen, ResultScreen, useSummary } from '@/features/meeting';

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
