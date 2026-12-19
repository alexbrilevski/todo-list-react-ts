import { authAPI } from "@/features/auth/api/authApi";
import type { RequestStatus } from "@/common/types/requestStatus";
import { handleRequestError, handleResponseError } from "@/common/utils/errorUtils";
import { setIsLoggedInAC } from "@/features/auth/model/authReducer";
import type { AppThunk } from "./store";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AppState = {
  isInitialized: boolean,
  status: RequestStatus,
  error: string | null,
};

export type AppActions =
  | ReturnType<typeof setAppIsInitialized>
  | ReturnType<typeof setAppStatusAC>
  | ReturnType<typeof setAppErrorAC>;

const initState: AppState = {
  isInitialized: false,
  status: 'idle' as RequestStatus,
  error: null,
};

export const initializeAppTC = (): AppThunk => {
  return (dispatch) => {
    authAPI.me()
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(setIsLoggedInAC(true));
        } else {
          handleResponseError(response.data, dispatch);
        }
        dispatch(setAppIsInitialized(true));
      })
      .catch(error => {
        handleRequestError(error, dispatch);
      });
  };
};

const appSlice = createSlice({
  name: 'app',
  initialState: initState,
  reducers: {
    setAppIsInitialized(state, action: PayloadAction<boolean>) {
      state.isInitialized = action.payload;
    },
    setAppStatusAC(state, action: PayloadAction<RequestStatus>) {
      state.status = action.payload;
    },
    setAppErrorAC(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  }
});

export const appReducer = appSlice.reducer;
export const { setAppIsInitialized, setAppStatusAC, setAppErrorAC } = appSlice.actions;
