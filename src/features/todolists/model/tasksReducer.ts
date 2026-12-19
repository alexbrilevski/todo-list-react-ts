import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  type DomainTask,
} from '@/features/todolists/types/task';
import {
  addTodoListTC,
  clearTodoListsDataAC,
  fetchTodoLists,
  removeTodoListTC,
  type ClearTodoListsDataAction,
} from './todoListsReducer';
import { todoListsApi, type UpdateTaskRequestData } from '@/features/todolists/api/todoListsApi';
import type { AppDispatch, RootState } from '@/app/store';
import { setAppStatusAC } from '@/app/appReducer';
import type { RequestStatus } from '@/common/types/requestStatus';
import { handleRequestError, handleResponseError } from '@/common/utils/errorUtils';

export type TasksStateType = {
  [key: string]: Array<DomainTask>,
};

type UpdateTaskModel = Partial<UpdateTaskRequestData>;

export type TaskActions =
  ReturnType<typeof changeTaskEntityStatusAC> |
  ClearTodoListsDataAction;

const initState: TasksStateType = {};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: initState,
  reducers: {
    changeTaskEntityStatusAC(state, action: PayloadAction<{ todoId: string, taskId: string, status: RequestStatus }>) {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks[taskIndex].entityStatus = action.payload.status;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchTasks.fulfilled, (state, action) => {
      state[action.payload.todoId] = action.payload.tasks.map(task => ({ ...task, entityStatus: 'idle' }));
    });
    builder.addCase(addTaskTC.fulfilled, (state, action) => {
      state[action.payload.todoListId].unshift({ ...action.payload, entityStatus: 'idle' });
    });
    builder.addCase(updateTaskTC.fulfilled, (state, action) => {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks[taskIndex] = { ...tasks[taskIndex], ...action.payload.model };
    });
    builder.addCase(deleteTaskTC.fulfilled, (state, action) => {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks.splice(taskIndex, 1);
    });
    builder.addCase(fetchTodoLists.fulfilled, (state, action) => {
      action.payload.forEach(todo => state[todo.id] = []);
    });
    builder.addCase(addTodoListTC.fulfilled, (state, action) => {
      state[action.payload.id] = [];
    });
    builder.addCase(removeTodoListTC.fulfilled, (state, action) => {
      delete state[action.payload];
    });
    builder.addCase(clearTodoListsDataAC, () => {
      return {};
    });
  },
});

export const tasksReducer = tasksSlice.reducer;
export const {
  changeTaskEntityStatusAC,
} = tasksSlice.actions;

export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (params: string, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));

    try {
      const response = await todoListsApi.getTasks(params);

      dispatch(setAppStatusAC('succeeded'));

      return { todoId: params, tasks: response.data.items };
    } catch (error) {
      handleRequestError(error as { message: string }, dispatch);

      return rejectWithValue(null);
    }
  }
);

export const addTaskTC = createAsyncThunk(
  'tasks/addTask',
  async (params: { todoId: string, title: string }, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));

    try {
      const response = await todoListsApi.createTask(params.todoId, params.title);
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
  }
);

export const updateTaskTC = createAsyncThunk.withTypes<{
  state: RootState, dispatch: AppDispatch, rejectValue: string | null
}>()(
  'tasks/updateTask',
  async (params: { todoId: string, taskId: string, model: UpdateTaskModel }, { getState, dispatch, rejectWithValue }) => {
    const taskToUpdate = getState().tasks[params.todoId].find(task => task.id === params.taskId);

    if (!taskToUpdate) {
      return rejectWithValue('Task not found in state');
    }

    const updateRequestTaskModel = { ...taskToUpdate, ...params.model };

    dispatch(setAppStatusAC('loading'));

    try {
      const response = await todoListsApi.updateTask(params.todoId, params.taskId, updateRequestTaskModel);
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
  }
);

export const deleteTaskTC = createAsyncThunk(
  'tasks/deleteTask',
  async (params: { todoId: string, taskId: string }, { dispatch, rejectWithValue }) => {
    dispatch(setAppStatusAC('loading'));
    dispatch(changeTaskEntityStatusAC({ ...params, status: 'loading' }));

    try {
      const response = await todoListsApi.deleteTask(params.todoId, params.taskId);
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
  }
);
