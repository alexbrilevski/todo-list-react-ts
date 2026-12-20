import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import {
  type DomainTask,
} from '@/features/todolists/types/task';
import {
  addTodoListTC,
  clearTodoListsDataAC,
  fetchTodoLists,
  removeTodoListTC,
} from './todoListsReducer';
import { todoListsApi, type UpdateTaskRequestData } from '@/features/todolists/api/todoListsApi';
import type { RequestStatus } from '@/common/types/requestStatus';
import { requestError, responseError } from '@/common/utils/thunkErrors';

export type TasksStateType = {
  [key: string]: Array<DomainTask>,
};

type UpdateTaskModel = Partial<UpdateTaskRequestData>;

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

export const fetchTasks = createAppAsyncThunk(
  'tasks/fetchTasks',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.getTasks(params);

      return { todoId: params, tasks: response.data.items };
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);

export const addTaskTC = createAppAsyncThunk(
  'tasks/addTask',
  async (params: { todoId: string, title: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.createTask(params.todoId, params.title);
      if (response.data.resultCode === 0) {
        return response.data.data.item;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);

export const updateTaskTC = createAppAsyncThunk(
  'tasks/updateTask',
  async (params: { todoId: string, taskId: string, model: UpdateTaskModel }, { getState, rejectWithValue }) => {
    const taskToUpdate = getState().tasks[params.todoId].find(task => task.id === params.taskId);

    if (!taskToUpdate) {
      return rejectWithValue({ message: 'Task not found in state' });
    }

    const updateRequestTaskModel = { ...taskToUpdate, ...params.model };

    try {
      const response = await todoListsApi.updateTask(params.todoId, params.taskId, updateRequestTaskModel);
      if (response.data.resultCode === 0) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);

export const deleteTaskTC = createAppAsyncThunk(
  'tasks/deleteTask',
  async (params: { todoId: string, taskId: string }, { dispatch, rejectWithValue }) => {
    dispatch(changeTaskEntityStatusAC({ ...params, status: 'loading' }));

    try {
      const response = await todoListsApi.deleteTask(params.todoId, params.taskId);
      if (response.data.resultCode === 0) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);
