import { forwardRef, type SyntheticEvent } from 'react';
import Snackbar, { type SnackbarCloseReason } from '@mui/material/Snackbar';
import MuiAlert, { type AlertProps } from '@mui/material/Alert';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectAppError, setAppErrorAC } from '@/app/appSlice';

const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props, ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant={"filled"} {...props} />;
});

const ErrorSnackbar = () => {
  const error = useAppSelector(selectAppError);
  const dispatch = useAppDispatch();

  const isOpen = error !== null;

  const handleClose = (_?: SyntheticEvent | Event | null, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return;
    }
    dispatch(setAppErrorAC(null));
  };

  return (
    <Snackbar open={isOpen} autoHideDuration={6000} onClose={handleClose}>
      <Alert onClose={handleClose} severity={"error"} sx={{ width: '100%' }}>
        {error}
      </Alert>
    </Snackbar>
  );
};

export default ErrorSnackbar;
