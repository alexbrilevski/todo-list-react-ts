import { useCallback, type FC } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { AppBar, Button, LinearProgress, Toolbar } from '@mui/material';
import { selectAppStatus } from '@/app/appSlice';
import { logoutTC, selectIsLoggedIn } from '@/features/auth/model/authSlice';

const AppHeader: FC = () => {
  const status = useAppSelector(selectAppStatus);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const dispatch = useAppDispatch();

  const onLogoutClick = useCallback(() => {
    dispatch(logoutTC());
  }, [dispatch]);

  return (
    <AppBar position="static">
      <Toolbar>
        {isLoggedIn &&
          <Button color="inherit" onClick={onLogoutClick}>
            Log out
          </Button>
        }
      </Toolbar>
      {status === 'loading' && <LinearProgress color='info' />}
    </AppBar>
  );
};

export default AppHeader;
