import { useEffect, type FC } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ErrorSnackbar from './components/ErrorSnackbar';
import AppHeader from './components/AppHeader';
import { CircularProgress, Container } from '@mui/material';
import ToDoListsList from '@/features/todolists/ui/ToDoListsList';
import Login from '@/features/auth/ui/Login';
import { useAppDispatch, useAppSelector } from './hooks';
import { initializeAppTC, selectIsInitialized } from './appSlice';

type AppProps = {
  isDemo?: boolean,
};

const App: FC<AppProps> = ({ isDemo = false }) => {
  const isInitialized = useAppSelector(selectIsInitialized);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!isDemo) dispatch(initializeAppTC());
  }, [dispatch, isDemo]);

  if (!isInitialized) {
    return (
      <div style={{ position: "fixed", top: "30%", width: "100%", textAlign: "center" }}>
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="App">
      <ErrorSnackbar />
      <AppHeader />
      <Container fixed>
        <Routes>
          <Route path="/" element={<ToDoListsList isDemo={isDemo} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/error404" element={<h1>Error 404: Page not found</h1>} />
          <Route path="*" element={<Navigate to="/error404" />} />
        </Routes>
      </Container>
    </div>
  );
}

export default App;
