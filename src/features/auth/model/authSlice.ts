import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { createAppAsyncThunk } from "@/app/createAppAsyncThunk";
import { authAPI, type LoginParams } from "@/features/auth/api/authApi";
import { requestError, responseError } from "@/common/utils/thunkErrors";
import { ResultCode } from "@/common/api/resultCode";
import { clearDataAC } from "@/common/actions/clearData";

type AuthState = {
  isLoggedIn: boolean,
};

const initialState: AuthState = {
  isLoggedIn: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  selectors: {
    selectIsLoggedIn: state => state.isLoggedIn,
  },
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
export const { selectIsLoggedIn } = authSlice.selectors;
export const { setIsLoggedInAC } = authSlice.actions;

export const loginTC = createAppAsyncThunk(
  'auth/login',
  async (params: LoginParams, { rejectWithValue }) => {
    try {
      const response = await authAPI.login(params);

      if (response.data.resultCode === ResultCode.Success) {
        return;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);

export const logoutTC = createAppAsyncThunk(
  'auth/logout',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await authAPI.logout();
      if (response.data.resultCode === ResultCode.Success) {
        dispatch(clearDataAC());

        return;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);
