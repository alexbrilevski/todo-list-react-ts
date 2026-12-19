import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { TodoListFilterValues, TodoListDomainType, TodoListType } from '@/features/todolists/types/todo';
import { todoListsApi } from '@/features/todolists/api/todoListsApi';
import { setAppStatusAC } from '@/app/appReducer';
import type { RequestStatus } from '@/common/types/requestStatus';
import { handleRequestError, handleResponseError } from '@/common/utils/errorUtils';
import type { AppDispatch, AppThunk, RootState } from '@/app/store';
import { fetchTasks } from './tasksReducer';

type ChangeTodoListFilterAction = ReturnType<typeof changeTodoListFilterAC>;
export type ChangeTodoListEntityStatusAction = ReturnType<typeof changeTodoListEntityStatusAC>;
export type ClearTodoListsDataAction = ReturnType<typeof clearTodoListsDataAC>;

export type TodoListActions =
  ChangeTodoListFilterAction |
  ChangeTodoListEntityStatusAction |
  ClearTodoListsDataAction;

const initState: Array<TodoListDomainType> = [];

const todoListsSlice = createSlice({
  name: 'todoLists',
  initialState: initState,
  reducers: {
    changeTodoListFilterAC(state, action: PayloadAction<{ id: string, filter: TodoListFilterValues }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].filter = action.payload.filter;
    },
    changeTodoListEntityStatusAC(state, action: PayloadAction<{ id: string, status: RequestStatus }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].entityStatus = action.payload.status;
    },
    clearTodoListsDataAC() {
      return [];
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTodoLists.fulfilled, (_, action) => {
        return action.payload.map(todo => ({ ...todo, filter: 'all', entityStatus: 'idle' }));
      })
      .addCase(addTodoListTC.fulfilled, (state, action) => {
        state.unshift({ ...action.payload, filter: 'all', entityStatus: 'idle' });
      })
      .addCase(changeTodoListTitleTC.fulfilled, (state, action) => {
        const index = state.findIndex(tl => tl.id === action.payload.id);
        if (index > -1) state[index].title = action.payload.title;
      })
      .addCase(removeTodoListTC.fulfilled, (state, action) => {
        state = state.filter(todo => todo.id !== action.payload);
      })
  },
});

export const todoListsReducer = todoListsSlice.reducer;
export const {
  changeTodoListFilterAC,
  changeTodoListEntityStatusAC,
  clearTodoListsDataAC
} = todoListsSlice.actions;

export const fetchTodoLists = createAsyncThunk.withTypes<{
  state: RootState, dispatch: AppDispatch, rejectValue: string | null
}>()('todoLists/fetchTodoLists', async (_, { dispatch, rejectWithValue }) => {
  dispatch(setAppStatusAC('loading'));

  try {
    const response = await todoListsApi.getTodolists();
    const todoLists = response.data;

    todoLists.forEach(todo => {
      dispatch(fetchTasks(todo.id));
    });

    dispatch(setAppStatusAC('succeeded'));

    return todoLists;
  } catch (error) {
    handleRequestError(error as { message: string }, dispatch);

    return rejectWithValue(null);
  }
});

export const addTodoListTC = createAsyncThunk(
  'todoLists/addTodoList',
  async (params: string, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));

    try {
      const response = await todoListsApi.createTodolist(params);

      if (response.data.resultCode === 0) {
        dispatch(setAppStatusAC('succeeded'));

        return response.data.data.item;
      } else {
        handleResponseError(response.data, dispatch);

        return rejectWithValue(null);
      }

    } catch (error) {
      handleRequestError(error as { message: string }, dispatch);

      return rejectWithValue(null);
    }
  },
);

export const changeTodoListTitleTC = createAsyncThunk(
  'todoLists/changeTodoListTitle',
  async (params: { id: string, title: string }, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));

    try {
      const response = await todoListsApi.updateTodolistTitle(params.id, params.title);

      if (response.data.resultCode === 0) {
        dispatch(setAppStatusAC('succeeded'));

        return params;
      } else {
        handleResponseError(response.data, dispatch);

        return rejectWithValue(null);
      }

    } catch (error) {
      handleRequestError(error as { message: string }, dispatch);

      return rejectWithValue(null);
    }
  },
);

export const removeTodoListTC = createAsyncThunk(
  'todoLists/removeTodoList',
  async (params: string, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));
    dispatch(changeTodoListEntityStatusAC({ id: params, status: 'loading' }));

    try {
      const response = await todoListsApi.deleteTodolist(params);

      if (response.data.resultCode === 0) {
        dispatch(setAppStatusAC('succeeded'));

        return params;
      } else {
        handleResponseError(response.data, dispatch);

        return rejectWithValue(null);
      }
    } catch (error) {
      handleRequestError(error as { message: string }, dispatch);

      return rejectWithValue(null);
    }
  },
);
