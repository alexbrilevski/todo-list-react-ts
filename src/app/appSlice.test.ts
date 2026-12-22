import type { TodoListType } from "@/features/todoLists/types/todoList";
import { addTodoListTC } from "@/features/todoLists/model/todoListsSlice";
import { deleteTaskTC } from "@/features/todoLists/model/tasksSlice";
import {
  appReducer,
  initializeAppTC,
  selectAppError,
  selectAppStatus,
  selectIsInitialized,
  setAppErrorAC,
  type AppState,
} from "./appSlice";
import { setupStore } from "./store";

let startState: AppState;

beforeEach(() => {
  startState = {
    isInitialized: false,
    status: "idle",
    error: null,
  };
});

test("Correct error message should be set to state", () => {
  const error: string | null = "Some error";
  const endState = appReducer(startState, setAppErrorAC(error));

  expect(startState.error).toBe(null);
  expect(endState.error).toBe(error);
});

test("App is marked as initialized when initialization succeeds", () => {
  const endState = appReducer(startState, initializeAppTC.fulfilled(undefined, "requestId"));

  expect(endState.isInitialized).toBe(true);
});

test("App is marked as initialized when initialization fails", () => {
  const endState = appReducer(
    startState,
    initializeAppTC.rejected(null, "requestId", undefined, { message: "Something went wrong" }),
  );

  expect(endState.isInitialized).toBe(true);
});

// The app slice handles the lifecycle actions of every async thunk with matchers.
// Each thunk has action creators for those actions: thunk.pending(requestId, arg),
// thunk.fulfilled(payload, requestId, arg) and thunk.rejected(error, requestId, arg, rejectValue).
// The tests create the actions directly, so no API request is made.
describe("Request status and errors of async thunks", () => {
  const requestId = "requestId";
  const title = "New list";

  test("Status is 'loading' while a thunk is pending", () => {
    const endState = appReducer(startState, addTodoListTC.pending(requestId, title));

    expect(endState.status).toBe("loading");
  });

  test("Status is 'succeeded' when a thunk is fulfilled", () => {
    const newTodoList: TodoListType = { id: "1", title, addedDate: "", order: 0 };
    const endState = appReducer(
      { ...startState, status: "loading" },
      addTodoListTC.fulfilled(newTodoList, requestId, title),
    );

    expect(endState.status).toBe("succeeded");
    expect(endState.error).toBe(null);
  });

  test("Server error message is shown when a thunk rejects with a value", () => {
    const endState = appReducer(
      { ...startState, status: "loading" },
      addTodoListTC.rejected(null, requestId, title, { message: "Title is too long" }),
    );

    expect(endState.status).toBe("failed");
    expect(endState.error).toBe("Title is too long");
  });

  test("Thrown error's message is shown when a thunk rejects without a value", () => {
    const endState = appReducer(
      { ...startState, status: "loading" },
      addTodoListTC.rejected(new Error("Network Error"), requestId, title),
    );

    expect(endState.status).toBe("failed");
    expect(endState.error).toBe("Network Error");
  });

  test("Matchers handle thunks of any feature", () => {
    const params = { todoListId: "todoListId", taskId: "taskId" };
    const endState = appReducer(
      startState,
      deleteTaskTC.rejected(null, requestId, params, { message: "Task not found" }),
    );

    expect(endState.status).toBe("failed");
    expect(endState.error).toBe("Task not found");
  });
});

// Slice selectors take the root state and read their slice from it,
// so the tests use a real store to check that they find the right part of the state.
test("App selectors read the app state from the root state", () => {
  const store = setupStore({ app: { isInitialized: true, status: "loading", error: "Some error" } });
  const state = store.getState();

  expect(selectIsInitialized(state)).toBe(true);
  expect(selectAppStatus(state)).toBe("loading");
  expect(selectAppError(state)).toBe("Some error");
});
