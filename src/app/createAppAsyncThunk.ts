import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ThunkError } from '@/common/utils/thunkErrors';
import type { AppDispatch, RootState } from './store';

// createAsyncThunk with the app's state, dispatch and rejection types already set
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState,
  dispatch: AppDispatch,
  rejectValue: ThunkError,
}>();
