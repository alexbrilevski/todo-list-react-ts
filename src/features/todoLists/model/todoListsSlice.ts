import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import type { TodoListFilterValues, TodoListDomainType } from '@/features/todoLists/types/todoList';
import { todoListsApi } from '@/features/todoLists/api/todoListsApi';
import { requestError, responseError } from '@/common/utils/thunkErrors';
import { ResultCode } from '@/common/api/resultCode';
import { clearDataAC } from '@/common/actions/clearData';

const initState: Array<TodoListDomainType> = [];

const todoListsSlice = createSlice({
  name: 'todoLists',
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
      .addCase(fetchTodoListsTC.fulfilled, (_, action) => {
        return action.payload.map(todoList => ({ ...todoList, filter: 'all', entityStatus: 'idle' }));
      })
      .addCase(addTodoListTC.fulfilled, (state, action) => {
        state.unshift({ ...action.payload, filter: 'all', entityStatus: 'idle' });
      })
      .addCase(updateTodoListTitleTC.fulfilled, (state, action) => {
        const index = state.findIndex(tl => tl.id === action.payload.id);
        if (index > -1) state[index].title = action.payload.title;
      })
      .addCase(deleteTodoListTC.pending, (state, action) => {
        const todoList = state.find(tl => tl.id === action.meta.arg);
        if (todoList) todoList.entityStatus = 'loading';
      })
      .addCase(deleteTodoListTC.fulfilled, (state, action) => {
        return state.filter(todoList => todoList.id !== action.payload);
      })
      .addCase(deleteTodoListTC.rejected, (state, action) => {
        const todoList = state.find(tl => tl.id === action.meta.arg);
        if (todoList) todoList.entityStatus = 'idle';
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

export const fetchTodoListsTC = createAppAsyncThunk(
  'todoLists/fetchTodoLists',
  async (_, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.getTodoLists();

      return response.data;
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  });

export const addTodoListTC = createAppAsyncThunk(
  'todoLists/addTodoList',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.createTodoList(params);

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

export const updateTodoListTitleTC = createAppAsyncThunk(
  'todoLists/updateTodoListTitle',
  async (params: { id: string, title: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.updateTodoListTitle(params.id, params.title);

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

export const deleteTodoListTC = createAppAsyncThunk(
  'todoLists/deleteTodoList',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.deleteTodoList(params);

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
