import {
  addTodoListTC,
  changeTodoListEntityStatusAC,
  changeTodoListFilterAC,
  changeTodoListTitleTC,
  fetchTodoLists,
  removeTodoListTC,
  todoListsReducer
} from './todoListsReducer';
import type { TodoListFilterValues, TodoListDomainType, TodoListType } from '@/features/todolists/types/todo';
import type { RequestStatus } from '@/common/types/requestStatus';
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
  const newTodoTitle = "New Todolist";
  const newTodo: TodoListType = { id: v1(), title: newTodoTitle, addedDate: "", order: 0 };
  const action = addTodoListTC.fulfilled(newTodo, "request_ID", newTodoTitle);

  const endState = todoListsReducer(startState, action);

  expect(endState.length).toBe(3);
  expect(endState[0].title).toBe(newTodoTitle);
});

test('Todo list title changes correctly', () => {
  const newTodolistTitle = "New Todolist";
  const actionParams = { id: todoListId2, title: newTodolistTitle };
  const action = changeTodoListTitleTC.fulfilled(actionParams, "request_ID", actionParams);

  const endState = todoListsReducer(startState, action);

  expect(endState[0].title).toBe("What to learn");
  expect(endState[1].title).toBe(newTodolistTitle);
});

test('Todo list filter changes correctly', () => {
  const newFilter: TodoListFilterValues = "completed";
  const action = changeTodoListFilterAC({ id: todoListId2, filter: newFilter });

  const endState = todoListsReducer(startState, action);

  expect(endState[0].filter).toBe("all");
  expect(endState[1].filter).toBe(newFilter);
});


test('Todo list is correctly removed', () => {
  const action = removeTodoListTC.fulfilled(todoListId1, "request_ID", todoListId1);

  const endState = todoListsReducer(startState, action);

  expect(endState.length).toBe(1);
  expect(endState[0].id).toBe(todoListId2);
});

test('Todo lists are set correctly to app state', () => {
  const action = fetchTodoLists.fulfilled(startState, "request_ID");
  const endState = todoListsReducer([], action);

  expect(endState.length).toBe(2);
});

test('Todo list entity status changes correctly', () => {
  const newStatus: RequestStatus = "loading";
  const action = changeTodoListEntityStatusAC({ id: todoListId2, status: newStatus });
  const endState = todoListsReducer(startState, action);

  expect(endState[0].entityStatus).toBe("idle");
  expect(endState[1].entityStatus).toBe(newStatus);
});
