import {
  addTodoListTC,
  changeTodoListFilterAC,
  updateTodoListTitleTC,
  fetchTodoListsTC,
  deleteTodoListTC,
  selectTodoLists,
  todoListsReducer
} from './todoListsSlice';
import type { TodoListFilterValues, TodoListDomainType, TodoListType } from '@/features/todoLists/types/todoList';
import { clearDataAC } from '@/common/actions/clearData';
import { setupStore } from '@/app/store';
import { v1 } from 'uuid';

let todoListId1: string;
let todoListId2: string;
let startState: Array<TodoListDomainType>;

beforeEach(() => {
  todoListId1 = v1();
  todoListId2 = v1();

  startState = [
    {
      id: todoListId1,
      title: "What to learn",
      addedDate: "",
      order: 0,
      filter: "all",
      entityStatus: "idle",
    },
    {
      id: todoListId2,
      title: "What to buy",
      addedDate: "",
      order: 1,
      filter: "all",
      entityStatus: "idle",
    },
  ];
});

test('Todo list is correctly added', () => {
  const newTodoListTitle = "New todo list";
  const newTodoList: TodoListType = { id: v1(), title: newTodoListTitle, addedDate: "", order: 0 };
  const action = addTodoListTC.fulfilled(newTodoList, "request_ID", newTodoListTitle);

  const endState = todoListsReducer(startState, action);

  expect(endState.length).toBe(3);
  expect(endState[0].title).toBe(newTodoListTitle);
});

test('Todo list title changes correctly', () => {
  const newTodoListTitle = "New todo list";
  const actionParams = { id: todoListId2, title: newTodoListTitle };
  const action = updateTodoListTitleTC.fulfilled(actionParams, "request_ID", actionParams);

  const endState = todoListsReducer(startState, action);

  expect(endState[0].title).toBe("What to learn");
  expect(endState[1].title).toBe(newTodoListTitle);
});

test('Todo list filter changes correctly', () => {
  const newFilter: TodoListFilterValues = "completed";
  const action = changeTodoListFilterAC({ id: todoListId2, filter: newFilter });

  const endState = todoListsReducer(startState, action);

  expect(endState[0].filter).toBe("all");
  expect(endState[1].filter).toBe(newFilter);
});


test('Todo list is correctly removed', () => {
  const action = deleteTodoListTC.fulfilled(todoListId1, "request_ID", todoListId1);

  const endState = todoListsReducer(startState, action);

  expect(endState.length).toBe(1);
  expect(endState[0].id).toBe(todoListId2);
});

test('Todo lists are set correctly to app state', () => {
  const action = fetchTodoListsTC.fulfilled(startState, "request_ID");
  const endState = todoListsReducer([], action);

  expect(endState.length).toBe(2);
});

test('Todo list entity status is set to loading while the todo list is being deleted', () => {
  const action = deleteTodoListTC.pending("request_ID", todoListId2);
  const endState = todoListsReducer(startState, action);

  expect(endState[0].entityStatus).toBe("idle");
  expect(endState[1].entityStatus).toBe("loading");
});

test('Todo list entity status is reset when deleting the todo list fails', () => {
  const loadingState = todoListsReducer(startState, deleteTodoListTC.pending("request_ID", todoListId2));
  const action = deleteTodoListTC.rejected(null, "request_ID", todoListId2, { message: "Some error" });
  const endState = todoListsReducer(loadingState, action);

  expect(endState[1].entityStatus).toBe("idle");
  expect(endState.length).toBe(2);
});

test('All todo lists are removed when user data is cleared', () => {
  const endState = todoListsReducer(startState, clearDataAC());

  expect(endState).toEqual([]);
});

test('Todo lists are selected from the root state', () => {
  // Selectors read the slice from the `todoLists` key of the root state
  const store = setupStore({ todoLists: startState });

  expect(selectTodoLists(store.getState())).toEqual(startState);
});
