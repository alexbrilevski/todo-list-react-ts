import { useCallback, type FC } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import type { RequestStatus } from '../../common/types/requestStatus';
import { AppBar, Button, LinearProgress, Toolbar } from '@mui/material';
import { logoutTC } from '../../features/auth/model/authReducer';

const AppHeader: FC = () => {
  const status = useAppSelector<RequestStatus>(state => state.app.status);
  const isLoggedIn = useAppSelector<boolean>(state => state.auth.isLoggedIn);
  const dispatch = useAppDispatch();

  const onLogoutClick = useCallback(() => {
    dispatch(logoutTC());
  }, []);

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
