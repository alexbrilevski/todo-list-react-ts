import { createSlice } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import {
  type DomainTask,
} from '@/features/todolists/types/task';
import {
  addTodoListTC,
  fetchTodoLists,
  removeTodoListTC,
} from './todoListsSlice';
import { todoListsApi, type UpdateTaskRequestData } from '@/features/todolists/api/todoListsApi';
import { requestError, responseError } from '@/common/utils/thunkErrors';
import { ResultCode } from '@/common/api/resultCode';
import { clearDataAC } from '@/common/actions/clearData';

export type TasksStateType = {
  [key: string]: Array<DomainTask>,
};

type UpdateTaskModel = Partial<UpdateTaskRequestData>;

const initState: TasksStateType = {};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: initState,
  selectors: {
    selectTasks: state => state,
  },
  reducers: {},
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
    builder.addCase(deleteTaskTC.pending, (state, action) => {
      const task = state[action.meta.arg.todoId]?.find(task => task.id === action.meta.arg.taskId);
      if (task) task.entityStatus = 'loading';
    });
    builder.addCase(deleteTaskTC.fulfilled, (state, action) => {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks.splice(taskIndex, 1);
    });
    builder.addCase(deleteTaskTC.rejected, (state, action) => {
      const task = state[action.meta.arg.todoId]?.find(task => task.id === action.meta.arg.taskId);
      if (task) task.entityStatus = 'idle';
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
    builder.addCase(clearDataAC, () => {
      return {};
    });
  },
});

export const tasksReducer = tasksSlice.reducer;
export const { selectTasks } = tasksSlice.selectors;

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
      if (response.data.resultCode === ResultCode.Success) {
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
      if (response.data.resultCode === ResultCode.Success) {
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
  async (params: { todoId: string, taskId: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.deleteTask(params.todoId, params.taskId);
      if (response.data.resultCode === ResultCode.Success) {
        return params;
      } else {
        return rejectWithValue(responseError(response.data));
      }
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);
