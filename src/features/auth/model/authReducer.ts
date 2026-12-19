import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authAPI, type LoginParams } from "@/features/auth/api/authApi";
import { handleRequestError, handleResponseError } from "@/common/utils/errorUtils";
import { setAppStatusAC } from "@/app/appReducer";
import { clearTodoListsDataAC } from "@/features/todolists/model/todoListsReducer";
import type { FieldError } from "@/common/api/types";

type AuthState = {
  isLoggedIn: boolean,
};

export type AuthActions = ReturnType<typeof setIsLoggedInAC>;

const initialState: AuthState = {
  isLoggedIn: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setIsLoggedInAC(state, action: PayloadAction<boolean>) {
      state.isLoggedIn = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loginTC.fulfilled, state => {
        state.isLoggedIn = true;
      })
      .addCase(logoutTC.fulfilled, state => {
        state.isLoggedIn = false;
      });
  },
});

export const authReducer = authSlice.reducer;
export const { setIsLoggedInAC } = authSlice.actions;

export const loginTC =
  createAsyncThunk<undefined, LoginParams, { rejectValue: { errors: Array<string>, fieldsErrors?: Array<FieldError> } }>(
    'auth/login', async (params, { dispatch, rejectWithValue }
    ) => {
    dispatch(setAppStatusAC("loading"));

    try {
      const response = await authAPI.login(params);

      if (response.data.resultCode === 0) {
        dispatch(clearTodoListsDataAC());
        dispatch(setAppStatusAC("succeeded"));

        return;
      } else {
        handleResponseError(response.data, dispatch);

        return rejectWithValue({
          errors: response.data.messages,
          fieldsErrors: response.data.fieldsErrors,
        });
      }
    } catch (error) {
      handleRequestError(error as { message: string }, dispatch);

      return rejectWithValue({
        errors: [(error as { message: string }).message],
        fieldsErrors: undefined,
      });
    }
  });

export const logoutTC = createAsyncThunk('auth/logout', async (_, { dispatch, rejectWithValue }) => {
  dispatch(setAppStatusAC("loading"));

  try {
    const response = await authAPI.logout();
    if (response.data.resultCode === 0) {
      dispatch(setIsLoggedInAC(false));
      dispatch(setAppStatusAC("succeeded"));

      return;
    } else {
      handleResponseError(response.data, dispatch);

      return rejectWithValue({});
    }
  } catch (error) {
    handleRequestError(error as { message: string }, dispatch);

    return rejectWithValue({});
  }
});
