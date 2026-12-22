import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import type { TodoListFilterValues, TodoListDomainType } from '@/features/todolists/types/todo';
import { todoListsApi } from '@/features/todolists/api/todoListsApi';
import { requestError, responseError } from '@/common/utils/thunkErrors';
import { ResultCode } from '@/common/api/resultCode';
import { clearDataAC } from '@/common/actions/clearData';

const initState: Array<TodoListDomainType> = [];

const todoListsSlice = createSlice({
  name: 'todoLists',
  // The slice is stored under `todos` in the root state: its selectors read it from there
  reducerPath: 'todos',
  selectors: {
    selectTodoLists: state => state,
  },
  initialState: initState,
  reducers: {
    changeTodoListFilterAC(state, action: PayloadAction<{ id: string, filter: TodoListFilterValues }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].filter = action.payload.filter;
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
      .addCase(removeTodoListTC.pending, (state, action) => {
        const todo = state.find(tl => tl.id === action.meta.arg);
        if (todo) todo.entityStatus = 'loading';
      })
      .addCase(removeTodoListTC.fulfilled, (state, action) => {
        return state.filter(todo => todo.id !== action.payload);
      })
      .addCase(removeTodoListTC.rejected, (state, action) => {
        const todo = state.find(tl => tl.id === action.meta.arg);
        if (todo) todo.entityStatus = 'idle';
      })
      .addCase(clearDataAC, () => {
        return [];
      });
  },
});

export const todoListsReducer = todoListsSlice.reducer;
export const { selectTodoLists } = todoListsSlice.selectors;
export const {
  changeTodoListFilterAC,
} = todoListsSlice.actions;

export const fetchTodoLists = createAppAsyncThunk(
  'todoLists/fetchTodoLists',
  async (_, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.getTodolists();

      return response.data;
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  });

export const addTodoListTC = createAppAsyncThunk(
  'todoLists/addTodoList',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.createTodolist(params);

      if (response.data.resultCode === ResultCode.Success) {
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

      if (response.data.resultCode === ResultCode.Success) {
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
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.deleteTodolist(params);

      if (response.data.resultCode === ResultCode.Success) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  },
);
