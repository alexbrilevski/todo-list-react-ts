import type { TodoListFilterValues, TodoListDomainType, TodoListType } from '@/features/todolists/types/todo';
import { todoListsApi } from '@/features/todolists/api/todoListsApi';
import { setAppStatusAC } from '@/app/appReducer';
import type { RequestStatus } from '@/common/types/requestStatus';
import { handleRequestError, handleResponseError } from '@/common/utils/errorUtils';
import type { AppThunk } from '@/app/store';
import { fetchTasks } from './tasksReducer';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type SetTodoListsAction = ReturnType<typeof setTodoListsAC>;
export type AddTodoListAction = ReturnType<typeof addTodoListAC>;
type ChangeTodoListTitleAction = ReturnType<typeof changeTodoListTitleAC>;
type ChangeTodoListFilterAction = ReturnType<typeof changeTodoListFilterAC>;
export type RemovedTodoListAction = ReturnType<typeof removeTodoListAC>;
export type ChangeTodoListEntityStatusAction = ReturnType<typeof changeTodoListEntityStatusAC>;
export type ClearTodoListsDataAction = ReturnType<typeof clearTodoListsDataAC>;

export type TodoListActions =
  SetTodoListsAction |
  AddTodoListAction |
  ChangeTodoListTitleAction |
  ChangeTodoListFilterAction |
  RemovedTodoListAction |
  ChangeTodoListEntityStatusAction |
  ClearTodoListsDataAction;

const initState: Array<TodoListDomainType> = [];

export const fetchTodoLists = (): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    todoListsApi.getTodolists()
      .then(response => {
        dispatch(setTodoListsAC(response.data));
        dispatch(setAppStatusAC('succeeded'));
        return response.data;
      })
      .then(todoLists => {
        todoLists.forEach(todo => {
          dispatch(fetchTasks(todo.id));
        });
      })
      .catch(error => {
        handleRequestError(error, dispatch);
      });;
  };
};

export const addTodoListTC = (title: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    todoListsApi.createTodolist(title)
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(addTodoListAC(response.data.data.item));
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

export const changeTodoListTitleTC = (id: string, title: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    todoListsApi.updateTodolistTitle(id, title)
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(changeTodoListTitleAC({ id, title }));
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

export const removeTodoListTC = (id: string): AppThunk => {
  return (dispatch) => {
    dispatch(setAppStatusAC('loading'));
    dispatch(changeTodoListEntityStatusAC({ id, status: 'loading' }));
    todoListsApi.deleteTodolist(id)
      .then(response => {
        if (response.data.resultCode === 0) {
          dispatch(removeTodoListAC(id));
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

const todoListsSlice = createSlice({
  name: 'todoLists',
  initialState: initState,
  reducers: {
    setTodoListsAC(_, action: PayloadAction<Array<TodoListType>>) {
      return action.payload.map(todo => ({ ...todo, filter: 'all', entityStatus: 'idle' }));
    },
    addTodoListAC(state, action: PayloadAction<TodoListType>) {
      state.unshift({ ...action.payload, filter: 'all', entityStatus: 'idle' });
    },
    changeTodoListTitleAC(state, action: PayloadAction<{ id: string, title: string }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].title = action.payload.title;
    },
    changeTodoListFilterAC(state, action: PayloadAction<{ id: string, filter: TodoListFilterValues }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].filter = action.payload.filter;
    },
    changeTodoListEntityStatusAC(state, action: PayloadAction<{ id: string, status: RequestStatus }>) {
      const index = state.findIndex(tl => tl.id === action.payload.id);
      if (index > -1) state[index].entityStatus = action.payload.status;
    },
    removeTodoListAC(state, action: PayloadAction<string>) {
      state = state.filter(todo => todo.id !== action.payload);
    },
    clearTodoListsDataAC() {
      return [];
    },
  },
});

export const todoListsReducer = todoListsSlice.reducer;
export const {
  setTodoListsAC,
  addTodoListAC,
  changeTodoListTitleAC,
  changeTodoListFilterAC,
  changeTodoListEntityStatusAC,
  removeTodoListAC,
  clearTodoListsDataAC
} = todoListsSlice.actions;
