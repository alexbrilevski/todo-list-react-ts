import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { appReducer } from './appSlice';
import { authReducer } from '@/features/auth/model/authSlice';
import { todoListsReducer } from '@/features/todoLists/model/todoListsSlice';
import { tasksReducer } from '@/features/todoLists/model/tasksSlice';

export const rootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  todoLists: todoListsReducer,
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
