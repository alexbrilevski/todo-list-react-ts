import type { Meta, StoryObj } from "@storybook/react-vite";
import { v1 } from "uuid";
import { configureStore } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import { Provider } from "react-redux";
import { HashRouter } from "react-router-dom";
import { appReducer } from "./appReducer";
import { authReducer } from "@/features/auth/model/authReducer";
import { todoListsReducer } from "@/features/todolists/model/todoListsReducer";
import { tasksReducer } from "@/features/todolists/model/tasksReducer";
import type { RootReducer, RootState } from "./store";
import { TaskPriorities, TaskStatuses } from "@/features/todolists/types/task";

import App from "./App";

const mockPreloadedState: RootState = {
  app: {
    isInitialized: false,
    status: "idle",
    error: null,
  },
  auth: {
    isLoggedIn: false,
  },
  todos: [
    {
      id: "todolistId1",
      title: "What to Learn",
      addedDate: "",
      order: 0,
      filter: "all",
      entityStatus: 'idle'
    },
    {
      id: "todolistId2",
      title: "What to Buy",
      addedDate: "",
      order: 1,
      filter: "all",
      entityStatus: 'idle',
    },
  ],
  tasks: {
    "todolistId1": [
      {
        id: v1(), title: "HTML&CSS", todoListId: "todolistId1", description: "",
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
      },
      {
        id: v1(), title: "JS", todoListId: "todolistId1", description: "",
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
      },
    ],
    "todolistId2": [
      {
        id: v1(), title: "Bread", todoListId: "todolistId2", description: "",
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
      },
      {
        id: v1(), title: "Milk", todoListId: "todolistId2", description: "",
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
      },
      {
        id: v1(), title: "Bread", todoListId: "todolistId2", description: "",
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
      },
    ],
  },
};

const rootReducer: RootReducer = combineReducers({
  app: appReducer,
  auth: authReducer,
  todos: todoListsReducer,
  tasks: tasksReducer,
});

const mockStore = configureStore({
  reducer: rootReducer,
  preloadedState: mockPreloadedState,
});

const meta = {
  title: "TodoList/App",
  component: App,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      return (
        <Provider store={mockStore}>
          <Story />
        </Provider>
      );
    },
    (Story) => {
      return (
        <HashRouter>
          <Story />
        </HashRouter>
      );
    },
  ],
} satisfies Meta<typeof App>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isDemo: true,
  }
};
