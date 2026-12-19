import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authAPI } from "@/features/auth/api/authApi";
import type { RequestStatus } from "@/common/types/requestStatus";
import { handleRequestError } from "@/common/utils/errorUtils";
import { setIsLoggedInAC } from "@/features/auth/model/authReducer";

export type AppState = {
  isInitialized: boolean,
  status: RequestStatus,
  error: string | null,
};

export type AppActions =
  | ReturnType<typeof setAppStatusAC>
  | ReturnType<typeof setAppErrorAC>;

const initState: AppState = {
  isInitialized: false,
  status: 'idle' as RequestStatus,
  error: null,
};

const appSlice = createSlice({
  name: 'app',
  initialState: initState,
  reducers: {
    setAppStatusAC(state, action: PayloadAction<RequestStatus>) {
      state.status = action.payload;
    },
    setAppErrorAC(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(initializeAppTC.fulfilled, state => {
      state.isInitialized = true;
    });
  },
});

export const appReducer = appSlice.reducer;
export const { setAppStatusAC, setAppErrorAC } = appSlice.actions;

export const initializeAppTC = createAsyncThunk('app/initializeApp', async (_, { dispatch, rejectWithValue }) => {
  try {
    const response = await authAPI.me();

    if (response.data.resultCode === 0) {
      dispatch(setIsLoggedInAC(true));

      return;
    }
  } catch (error) {
    handleRequestError(error as { message: string }, dispatch);

    return rejectWithValue({});
  }
});
