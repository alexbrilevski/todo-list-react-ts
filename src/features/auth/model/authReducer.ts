import { authAPI, type LoginParams } from "@/features/auth/api/authApi";
import { handleRequestError, handleResponseError } from "@/common/utils/errorUtils";
import { setAppStatusAC } from "@/app/appReducer";
import type { AppThunk } from "@/app/store";
import { clearTodoListsDataAC } from "@/features/todolists/model/todoListsReducer";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type AuthState = {
  isLoggedIn: boolean,
};

export type AuthActions = ReturnType<typeof setIsLoggedInAC>;

const initialState: AuthState = {
  isLoggedIn: false,
};

export const loginTC = (data: LoginParams): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC("loading"));
    authAPI
      .login(data)
      .then((response) => {
        if (response.data.resultCode === 0) {
          dispatch(clearTodoListsDataAC());
          dispatch(setIsLoggedInAC(true));
          dispatch(setAppStatusAC("succeeded"));
        } else {
          handleResponseError(response.data, dispatch);
        }
      })
      .catch((error) => {
        handleRequestError(error, dispatch);
      });
  };
};

export const logoutTC = (): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC("loading"));
    authAPI
      .logout()
      .then((response) => {
        if (response.data.resultCode === 0) {
          dispatch(setIsLoggedInAC(false));
          dispatch(setAppStatusAC("succeeded"));
        } else {
          handleResponseError(response.data, dispatch);
        }
      })
      .catch((error) => {
        handleRequestError(error, dispatch);
      });
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setIsLoggedInAC(state, action: PayloadAction<boolean>) {
      state.isLoggedIn = action.payload;
    },
  },
});

export const authReducer = authSlice.reducer;
export const { setIsLoggedInAC } = authSlice.actions;
