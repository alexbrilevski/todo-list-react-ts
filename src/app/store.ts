import { combineReducers, createStore, applyMiddleware } from 'redux';
import { appReducer, type AppActions } from './appReducer';
import { authReducer, type AuthActions } from '../features/auth/model/authReducer';
import { todoListsReducer, type TodoListActions } from '../features/todolists/model/todoListsReducer';
import { tasksReducer, type TaskActions } from '../features/todolists/model/tasksReducer';
import { thunk, type ThunkAction, type ThunkDispatch } from 'redux-thunk';

export type RootState = ReturnType<typeof rootReducer>;
export type RootAction = AppActions | AuthActions | TodoListActions | TaskActions;
export type AppDispatch = ThunkDispatch<RootState, unknown, RootAction>;
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, RootAction>;

const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  todos: todoListsReducer,
  tasks: tasksReducer,
});

export const store = createStore(rootReducer, undefined, applyMiddleware(thunk));
