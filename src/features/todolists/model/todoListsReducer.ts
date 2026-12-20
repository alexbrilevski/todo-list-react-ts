import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import type { TodoListFilterValues, TodoListDomainType } from '@/features/todolists/types/todo';
import { todoListsApi } from '@/features/todolists/api/todoListsApi';
import type { RequestStatus } from '@/common/types/requestStatus';
import { requestError, responseError } from '@/common/utils/thunkErrors';
import { fetchTasks } from './tasksReducer';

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
        return state.filter(todo => todo.id !== action.payload);
      })
  },
});

export const todoListsReducer = todoListsSlice.reducer;
export const {
  changeTodoListFilterAC,
  changeTodoListEntityStatusAC,
  clearTodoListsDataAC
} = todoListsSlice.actions;

export const fetchTodoLists = createAppAsyncThunk(
  'todoLists/fetchTodoLists',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const response = await todoListsApi.getTodolists();
      const todoLists = response.data;

      todoLists.forEach(todo => {
        dispatch(fetchTasks(todo.id));
      });

      return todoLists;
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  });

export const addTodoListTC = createAppAsyncThunk(
  'todoLists/addTodoList',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.createTodolist(params);

      if (response.data.resultCode === 0) {
        return response.data.data.item;
      } else {
        return rejectWithValue(responseError(response.data));
      }

    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  },
);

export const changeTodoListTitleTC = createAppAsyncThunk(
  'todoLists/changeTodoListTitle',
  async (params: { id: string, title: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.updateTodolistTitle(params.id, params.title);

      if (response.data.resultCode === 0) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }

    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  },
);

export const removeTodoListTC = createAppAsyncThunk(
  'todoLists/removeTodoList',
  async (params: string, { dispatch, rejectWithValue }) => {
    dispatch(changeTodoListEntityStatusAC({ id: params, status: 'loading' }));

    try {
      const response = await todoListsApi.deleteTodolist(params);

      if (response.data.resultCode === 0) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  },
);
