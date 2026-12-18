import type { TodoListFilterValues, TodoListDomainType, TodoListType } from '@/features/todolists/types/todo';
import { todoListsApi } from '@/features/todolists/api/todoListsApi';
import { setAppStatusAC } from '@/app/appReducer';
import type { RequestStatus } from '@/common/types/requestStatus';
import { handleRequestError, handleResponseError } from '@/common/utils/errorUtils';
import type { AppThunk } from '@/app/store';
import { fetchTasks } from './tasksReducer';

export const TODOLIST_ACTION_TYPES = {
  SET_TODOS: 'todoList/SET_TODOS',
  ADD: 'todoList/ADD',
  CHANGE_TITLE: 'todoList/CHANGE_TITLE',
  CHANGE_FILTER: 'todoList/CHANGE_FILTER',
  CHANGE_ENTITY_STATUS: 'todoList/CHANGE_ENTITY_STATUS',
  REMOVE: 'todoList/REMOVE',
  CLEAR_TODOS: 'todoList/CLEAR_TODOLISTS_DATA',
} as const;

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

export const todoListsReducer = (state: Array<TodoListDomainType> = initState, action: TodoListActions): Array<TodoListDomainType> => {
  switch (action.type) {
    case TODOLIST_ACTION_TYPES.SET_TODOS:
      return action.todos.map(todo => ({ ...todo, filter: 'all', entityStatus: 'idle' }));
    case TODOLIST_ACTION_TYPES.ADD:
      return [
        { ...action.newTodo, filter: 'all', entityStatus: 'idle' },
        ...state,
      ];
    case TODOLIST_ACTION_TYPES.CHANGE_TITLE:
      return state.map(todo => todo.id === action.id ?
        { ...todo, title: action.title } : todo);
    case TODOLIST_ACTION_TYPES.CHANGE_FILTER:
      return state.map(todo => todo.id === action.id ?
        { ...todo, filter: action.filter } : todo);
    case TODOLIST_ACTION_TYPES.REMOVE:
      return state.filter(todo => todo.id !== action.id);
    case TODOLIST_ACTION_TYPES.CHANGE_ENTITY_STATUS: {
      return state.map(todo => todo.id === action.id ?
        { ...todo, entityStatus: action.status } : todo);;
    }
    case TODOLIST_ACTION_TYPES.CLEAR_TODOS: {
      return [];
    }
    default:
      return state;
  }
};

export const setTodoListsAC = (todos: Array<TodoListType>) => {
  return { type: TODOLIST_ACTION_TYPES.SET_TODOS, todos };
};

export const addTodoListAC = (newTodo: TodoListType) => {
  return { type: TODOLIST_ACTION_TYPES.ADD, newTodo };
};

export const changeTodoListTitleAC = (id: string, title: string) => {
  return { type: TODOLIST_ACTION_TYPES.CHANGE_TITLE, id, title };
};

export const changeTodoListFilterAC = (id: string, filter: TodoListFilterValues) => {
  return { type: TODOLIST_ACTION_TYPES.CHANGE_FILTER, id, filter };
};

export const removeTodoListAC = (id: string) => {
  return { type: TODOLIST_ACTION_TYPES.REMOVE, id };
};

export const changeTodoListEntityStatusAC = (id: string, status: RequestStatus) => {
  return { type: TODOLIST_ACTION_TYPES.CHANGE_ENTITY_STATUS, id, status };
};

export const clearTodoListsDataAC = () => {
  return { type: TODOLIST_ACTION_TYPES.CLEAR_TODOS };
};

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
          dispatch(changeTodoListTitleAC(id, title));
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
    dispatch(changeTodoListEntityStatusAC(id, 'loading'));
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
