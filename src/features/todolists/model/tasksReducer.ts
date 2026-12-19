import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  type DomainTask,
  type TaskType
} from '@/features/todolists/types/task';
import {
  addTodoListAC,
  clearTodoListsDataAC,
  removeTodoListAC,
  setTodoListsAC,
  type AddTodoListAction,
  type ClearTodoListsDataAction,
  type RemovedTodoListAction,
  type SetTodoListsAction
} from './todoListsReducer';
import { todoListsApi, type UpdateTaskRequestData } from '@/features/todolists/api/todoListsApi';
import type { AppThunk } from '@/app/store';
import { setAppStatusAC } from '@/app/appReducer';
import type { RequestStatus } from '@/common/types/requestStatus';
import { handleRequestError, handleResponseError } from '@/common/utils/errorUtils';

export type TasksStateType = {
  [key: string]: Array<DomainTask>,
};

type UpdateTaskModel = Partial<UpdateTaskRequestData>;

type SetTasksAction = ReturnType<typeof setTasksAC>;
type AddTaskAction = ReturnType<typeof addTaskAC>;
type UpdateTaskAction = ReturnType<typeof updateTaskAC>;
type RemovedTaskAction = ReturnType<typeof removeTaskAC>;

export type TaskActions =
  SetTasksAction |
  AddTaskAction |
  UpdateTaskAction |
  RemovedTaskAction |
  ReturnType<typeof changeTaskEntityStatusAC> |
  SetTodoListsAction |
  AddTodoListAction |
  RemovedTodoListAction |
  ClearTodoListsDataAction;

const initState: TasksStateType = {};

export const fetchTasks = (todoListId: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    todoListsApi.getTasks(todoListId)
      .then(response => {
        dispatch(setTasksAC({ todoId: todoListId, tasks: response.data.items }));
        dispatch(setAppStatusAC('succeeded'));
      })
      .catch(error => {
        handleRequestError(error, dispatch);
      });;
  };
};

export const addTaskTC = (todoListId: string, title: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    todoListsApi.createTask(todoListId, title)
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(addTaskAC(response.data.data.item));
          dispatch(setAppStatusAC('succeeded'));
        } else {
          handleResponseError(response.data, dispatch);
        }
      })
      .catch(error => {
        handleRequestError(error, dispatch);
      });
  };
};

export const updateTaskTC = (todoListId: string, taskId: string, taskModel: UpdateTaskModel): AppThunk => {
  return (dispatch, getState) => {
    const taskToUpdate = getState().tasks[todoListId].find(task => task.id === taskId);

    if (taskToUpdate) {
      const updateRequestTaskModel = { ...taskToUpdate, ...taskModel };

      dispatch(setAppStatusAC('loading'));
      todoListsApi.updateTask(todoListId, taskId, updateRequestTaskModel)
        .then(response => {
          if (response.data.resultCode === 0) {
            dispatch(updateTaskAC({ todoId: todoListId, taskId, model: taskModel }));
            dispatch(setAppStatusAC('succeeded'));
          } else {
            handleResponseError(response.data, dispatch);
          }
        })
        .catch(error => {
          handleRequestError(error, dispatch);
        });;
    }
  };
};

export const deleteTaskTC = (todoId: string, taskId: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    dispatch(changeTaskEntityStatusAC({ todoId, taskId, status: 'loading' }));
    todoListsApi.deleteTask(todoId, taskId)
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(removeTaskAC({ todoId, taskId }));
          dispatch(setAppStatusAC('succeeded'));
        } else {
          handleResponseError(response.data, dispatch);
        }
      })
      .catch(error => {
        handleRequestError(error, dispatch);
      });;
  };
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: initState,
  reducers: {
    setTasksAC(state, action: PayloadAction<{ todoId: string, tasks: Array<TaskType> }>) {
      state[action.payload.todoId] = action.payload.tasks.map(task => ({ ...task, entityStatus: 'idle' }));
    },
    addTaskAC(state, action: PayloadAction<TaskType>) {
      state[action.payload.todoListId].unshift({ ...action.payload, entityStatus: 'idle' });
    },
    updateTaskAC(state, action: PayloadAction<{ todoId: string, taskId: string, model: UpdateTaskModel }>) {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks[taskIndex] = { ...tasks[taskIndex], ...action.payload.model };
    },
    changeTaskEntityStatusAC(state, action: PayloadAction<{ todoId: string, taskId: string, status: RequestStatus }>) {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks[taskIndex].entityStatus = action.payload.status;
    },
    removeTaskAC(state, action: PayloadAction<{ todoId: string, taskId: string }>) {
      const tasks = state[action.payload.todoId];
      const taskIndex = tasks.findIndex(task => task.id === action.payload.taskId);
      if (taskIndex > -1) tasks.splice(taskIndex, 1);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(setTodoListsAC, (state, action) => {
      action.payload.forEach(todo => state[todo.id] = []);
    });
    builder.addCase(addTodoListAC, (state, action) => {
      state[action.payload.id] = [];
    });
    builder.addCase(removeTodoListAC, (state, action) => {
      delete state[action.payload];
    });
    builder.addCase(clearTodoListsDataAC, () => {
      return {};
    });
  },
});

export const tasksReducer = tasksSlice.reducer;
export const {
  setTasksAC,
  addTaskAC,
  updateTaskAC,
  changeTaskEntityStatusAC,
  removeTaskAC
} = tasksSlice.actions;
