import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { appReducer } from './appSlice';
import { authReducer } from '@/features/auth/model/authSlice';
import { todoListsReducer } from '@/features/todolists/model/todoListsSlice';
import { tasksReducer } from '@/features/todolists/model/tasksSlice';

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
