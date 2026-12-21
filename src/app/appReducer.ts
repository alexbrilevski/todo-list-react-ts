import { createSlice, isFulfilled, isPending, isRejected, type PayloadAction } from "@reduxjs/toolkit";
import { createAppAsyncThunk } from "./createAppAsyncThunk";
import { authAPI } from "@/features/auth/api/authApi";
import type { RequestStatus } from "@/common/types/requestStatus";
import { getThunkErrorMessage, requestError } from "@/common/utils/thunkErrors";
import { setIsLoggedInAC } from "@/features/auth/model/authReducer";

export type AppState = {
  isInitialized: boolean,
  status: RequestStatus,
  error: string | null,
};

const initState: AppState = {
  isInitialized: false,
  status: 'idle',
  error: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState: initState,
  reducers: {
    setAppErrorAC(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(initializeAppTC.fulfilled, state => {
        state.isInitialized = true;
      })
      .addCase(initializeAppTC.rejected, state => {
        state.isInitialized = true;
      })
      .addMatcher(isPending, state => {
        state.status = 'loading';
      })
      .addMatcher(isFulfilled, state => {
        state.status = 'succeeded';
      })
      .addMatcher(isRejected, (state, action) => {
        state.status = 'failed';
        state.error = getThunkErrorMessage(action.payload, action.error.message);
      });
  },
});

export const appReducer = appSlice.reducer;
export const { setAppErrorAC } = appSlice.actions;

export const initializeAppTC = createAppAsyncThunk(
  'app/initializeApp',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await authAPI.me();

      if (response.data.resultCode === 0) {
        dispatch(setIsLoggedInAC(true));

        return;
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);
