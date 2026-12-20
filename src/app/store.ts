import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { appReducer } from './appReducer';
import { authReducer } from '@/features/auth/model/authReducer';
import { todoListsReducer } from '@/features/todolists/model/todoListsReducer';
import { tasksReducer } from '@/features/todolists/model/tasksReducer';

export const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  todos: todoListsReducer,
  tasks: tasksReducer,
});

export const setupStore = (preloadedState?: Partial<RootState>) => {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
};

export const store = setupStore();

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
