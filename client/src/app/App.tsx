import { Route, Routes, useNavigate } from 'react-router';
import { InputScreen, ResultScreen, useSummary } from '@/features/meeting';
import { paths } from './paths';
import { RedirectHome } from './RedirectHome';
import { useScrollToTop } from './useScrollToTop';

export function App() {
  const meeting = useSummary();
  const navigate = useNavigate();
  useScrollToTop();

  const { state } = meeting;
  const goHome = () => navigate(paths.home);
  const showResult = () => navigate(paths.result);

  const submit = async () => {
    if (await meeting.submit()) showResult();
  };

  const startOver = () => {
    meeting.startOver();
    goHome();
  };

  return (
    <Routes>
      <Route
        path={paths.home}
        element={
          <InputScreen
            text={meeting.text}
            state={state}
            onTextChange={meeting.setText}
            onSubmit={submit}
            onShowResult={state.status === 'success' ? showResult : undefined}
          />
        }
      />
      <Route
        path={paths.result}
        element={
          state.status === 'success' ? (
            <ResultScreen
              result={state.result}
              onUpdateTask={meeting.updateTask}
              onReorderTasks={meeting.reorderTasks}
              onEditText={goHome}
              onNewMeeting={startOver}
            />
          ) : (
            <RedirectHome />
          )
        }
      />
      <Route path="*" element={<RedirectHome />} />
    </Routes>
  );
}
