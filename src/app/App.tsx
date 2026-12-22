import { useEffect, type FC } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ErrorSnackbar from './components/ErrorSnackbar';
import AppHeader from './components/AppHeader';
import { CircularProgress, Container } from '@mui/material';
import ToDoListsList from '@/features/todolists/ui/ToDoListsList';
import Login from '@/features/auth/ui/Login';
import { useAppDispatch, useAppSelector } from './hooks';
import { initializeAppTC, selectIsInitialized } from './appSlice';
import { selectIsLoggedIn } from '@/features/auth/model/authSlice';
import ProtectedRoute from '@/common/components/ProtectedRoute/ProtectedRoute';
import { PATH } from '@/common/routing/paths';

type AppProps = {
  isDemo?: boolean,
};

const App: FC<AppProps> = ({ isDemo = false }) => {
  const isInitialized = useAppSelector(selectIsInitialized);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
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
          <Route element={<ProtectedRoute isAllowed={isLoggedIn} redirectPath={PATH.Login} />}>
            <Route path={PATH.Main} element={<ToDoListsList isDemo={isDemo} />} />
          </Route>
          <Route element={<ProtectedRoute isAllowed={!isLoggedIn} redirectPath={PATH.Main} />}>
            <Route path={PATH.Login} element={<Login />} />
          </Route>
          <Route path={PATH.NotFound} element={<h1>Error 404: Page not found</h1>} />
          <Route path="*" element={<Navigate to={PATH.NotFound} replace />} />
        </Routes>
      </Container>
    </div>
  );
}

export default App;
