import { createSlice } from '@reduxjs/toolkit';
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk';
import {
  type TaskDomainType,
} from '@/features/todoLists/types/task';
import {
  addTodoListTC,
  fetchTodoListsTC,
  deleteTodoListTC,
} from './todoListsSlice';
import { todoListsApi, type UpdateTaskRequestData } from '@/features/todoLists/api/todoListsApi';
import { requestError, responseError } from '@/common/utils/thunkErrors';
import { ResultCode } from '@/common/api/resultCode';
import { clearDataAC } from '@/common/actions/clearData';

export type TasksStateType = {
  [key: string]: Array<TaskDomainType>,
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
    builder.addCase(fetchTasksTC.fulfilled, (state, action) => {
      state[action.payload.todoListId] = action.payload.tasks.map(task => ({ ...task, entityStatus: 'idle' }));
    });
    builder.addCase(addTaskTC.fulfilled, (state, action) => {
      state[action.payload.todoListId].unshift({ ...action.payload, entityStatus: 'idle' });
    });
    builder.addCase(updateTaskTC.fulfilled, (state, action) => {
      const tasks = state[action.payload.todoListId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks[taskIndex] = { ...tasks[taskIndex], ...action.payload.model };
    });
    builder.addCase(deleteTaskTC.pending, (state, action) => {
      const task = state[action.meta.arg.todoListId]?.find(task => task.id === action.meta.arg.taskId);
      if (task) task.entityStatus = 'loading';
    });
    builder.addCase(deleteTaskTC.fulfilled, (state, action) => {
      const tasks = state[action.payload.todoListId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks.splice(taskIndex, 1);
    });
    builder.addCase(deleteTaskTC.rejected, (state, action) => {
      const task = state[action.meta.arg.todoListId]?.find(task => task.id === action.meta.arg.taskId);
      if (task) task.entityStatus = 'idle';
    });
    builder.addCase(fetchTodoListsTC.fulfilled, (state, action) => {
      action.payload.forEach(todoList => state[todoList.id] = []);
    });
    builder.addCase(addTodoListTC.fulfilled, (state, action) => {
      state[action.payload.id] = [];
    });
    builder.addCase(deleteTodoListTC.fulfilled, (state, action) => {
      delete state[action.payload];
    });
    builder.addCase(clearDataAC, () => {
      return {};
    });
  },
});

export const tasksReducer = tasksSlice.reducer;
export const { selectTasks } = tasksSlice.selectors;

export const fetchTasksTC = createAppAsyncThunk(
  'tasks/fetchTasks',
  async (params: string, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.getTasks(params);

      return { todoListId: params, tasks: response.data.items };
    } catch (error) {
      return rejectWithValue(requestError(error));
    }
  }
);

export const addTaskTC = createAppAsyncThunk(
  'tasks/addTask',
  async (params: { todoListId: string, title: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.createTask(params.todoListId, params.title);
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
  async (params: { todoListId: string, taskId: string, model: UpdateTaskModel }, { getState, rejectWithValue }) => {
    const taskToUpdate = getState().tasks[params.todoListId].find(task => task.id === params.taskId);

    if (!taskToUpdate) {
      return rejectWithValue({ message: 'Task not found in state' });
    }

    const updateRequestTaskModel = { ...taskToUpdate, ...params.model };

    try {
      const response = await todoListsApi.updateTask(params.todoListId, params.taskId, updateRequestTaskModel);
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
  async (params: { todoListId: string, taskId: string }, { rejectWithValue }) => {
    try {
      const response = await todoListsApi.deleteTask(params.todoListId, params.taskId);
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
