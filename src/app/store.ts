import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import { appReducer, type AppActions } from './appReducer';
import { authReducer, type AuthActions } from '@/features/auth/model/authReducer';
import { todoListsReducer, type TodoListActions } from '@/features/todolists/model/todoListsReducer';
import { tasksReducer, type TaskActions } from '@/features/todolists/model/tasksReducer';
import { type ThunkAction } from 'redux-thunk';

export type RootReducer = typeof rootReducer;
export type RootState = ReturnType<typeof store.getState>;
export type RootAction = AppActions | AuthActions | TodoListActions | TaskActions;
export type AppDispatch = typeof store.dispatch;
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, RootAction>;

const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  todos: todoListsReducer,
  tasks: tasksReducer,
});

export const store = configureStore({
  reducer: rootReducer,
});
