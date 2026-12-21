import {
  tasksReducer,
  type TasksStateType,
  fetchTasks,
  addTaskTC,
  updateTaskTC,
  deleteTaskTC,
  selectTasks
} from './tasksSlice';
import type { TodoListDomainType, TodoListType } from '@/features/todolists/types/todo';
import { addTodoListTC, fetchTodoLists, removeTodoListTC, todoListsReducer } from './todoListsSlice';
import { TaskPriorities, TaskStatuses, type TaskType } from '@/features/todolists/types/task';
import { clearDataAC } from '@/common/actions/clearData';
import { setupStore } from '@/app/store';
import { v1 } from 'uuid';

const todoListId1: string = 'todoListId1';
const todoListId2: string = 'todoListId2';
let startState: TasksStateType;

beforeEach(() => {
  startState = {
    [todoListId1]: [
      {
        id: '1', title: 'HTML & CSS', todoListId: todoListId1, description: '',
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '2', title: 'JS', todoListId: todoListId1, description: '',
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '3', title: 'React', todoListId: todoListId1, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
    ],
    [todoListId2]: [
      {
        id: '1', title: 'Bread', todoListId: todoListId2, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '2', title: 'Milk', todoListId: todoListId2, description: '',
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '3', title: 'Tea', todoListId: todoListId2, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
    ],
  };
});

test('Task is correctly added to specified Todo list', () => {
  const newTaskId = v1();
  const todoId = todoListId2;
  const newTaskTitle = 'Juce';
  const newTask: TaskType = {
    id: newTaskId,
    todoListId: todoListId2,
    title: newTaskTitle,
    description: '',
    status: TaskStatuses.New,
    priority: TaskPriorities.Low,
    startDate: '',
    deadline: '',
    addedDate: '',
    order: 0,
  };
  const action = addTaskTC.fulfilled(newTask, "request_ID", { todoId, title: newTaskTitle });

  const endState = tasksReducer(startState, action);

  expect(endState[todoListId1].length).toBe(3);
  expect(endState[todoId].length).toBe(4);
  expect(endState[todoId][0].id).toBe(newTaskId);
  expect(endState[todoId][0].title).toBe(newTaskTitle);
  expect(endState[todoId][0].status).toBe(TaskStatuses.New);
});

test('Task title changes correctly in specified Todo list', () => {
  const todoId = 'todoListId2';
  const taskId = '2';
  const newTaskTitle = 'Coffee';
  const actionParams = { todoId, taskId, model: { title: newTaskTitle } };
  const action = updateTaskTC.fulfilled(actionParams, "request_ID", actionParams);

  const endState = tasksReducer(startState, action);

  expect(endState[todoListId1][1].title).toBe('JS');
  expect(endState[todoId][1].title).toBe(newTaskTitle);
});

test('Task status changes correctly in specified Todo list', () => {
  const todoId = todoListId2;
  const taskId = '2';
  const status = TaskStatuses.New;
  const actionParams = { todoId, taskId, model: { status } };
  const action = updateTaskTC.fulfilled(actionParams, "request_ID", actionParams);

  const endState = tasksReducer(startState, action);

  expect(endState[todoListId1][1].status).toBe(TaskStatuses.Completed);
  expect(endState[todoId][1].status).toBe(status);
});

test('Task is correctly removed from specified Todo list', () => {
  const actionParams = { todoId: todoListId2, taskId: '2' };
  const action = deleteTaskTC.fulfilled(actionParams, "request_ID", actionParams);

  const endState = tasksReducer(startState, action);

  expect(endState).toEqual({
    [todoListId1]: [
      {
        id: '1', title: 'HTML & CSS', todoListId: todoListId1, description: '',
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '2', title: 'JS', todoListId: todoListId1, description: '',
        status: TaskStatuses.Completed, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '3', title: 'React', todoListId: todoListId1, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
    ],
    [todoListId2]: [
      {
        id: '1', title: 'Bread', todoListId: todoListId2, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
      {
        id: '3', title: 'Tea', todoListId: todoListId2, description: '',
        status: TaskStatuses.New, priority: TaskPriorities.Low,
        startDate: '', deadline: '', addedDate: '', order: 0, entityStatus: 'idle',
      },
    ],
  });
});

test('Property with an empty array is added to state when a new Todo list is added', () => {
  const newTodo: TodoListType = { id: v1(), title: "New Todo list", addedDate: "", order: 0 };

  const action = addTodoListTC.fulfilled(newTodo, "request_ID", newTodo.title);

  const endState = tasksReducer(startState, action);

  const keys = Object.keys(endState);
  const newKey = keys.find(k => k != todoListId1 && k != todoListId2);
  if (!newKey) {
    throw Error('New key should be added');
  }

  expect(keys.length).toBe(3);
  expect(endState[newKey]).toStrictEqual([]);
});

test('Todo list Ids added to Todo lists and Tasks state is equal', () => {
  const startTasksState: TasksStateType = {};
  const startTodoListsState: Array<TodoListDomainType> = [];
  const newTodo: TodoListType = { id: v1(), title: "New Todo list", addedDate: "", order: 0 };

  const action = addTodoListTC.fulfilled(newTodo, "request_ID", newTodo.title);

  const endTasksState = tasksReducer(startTasksState, action);
  const endTodoListsState = todoListsReducer(startTodoListsState, action);

  const keys = Object.keys(endTasksState);
  const idFromTasks = keys[0];
  const idFromTodolists = endTodoListsState[0].id;

  expect(idFromTasks).toBe(action.payload.id);
  expect(idFromTodolists).toBe(action.payload.id);
});

test('Property with specified Todo list Id should be deleted from state', () => {
  const action = removeTodoListTC.fulfilled(todoListId2, "request_ID", todoListId2);;

  const endState = tasksReducer(startState, action);
  const keys = Object.keys(endState);;

  expect(keys.length).toBe(1);
  expect(endState[todoListId2]).not.toBeDefined();
});

test('Empty tasks arrays are added to state correctly when todo lists are set', () => {
  const todos = [
    { id: todoListId1, title: "What to learn", addedDate: "", order: 0 },
    { id: todoListId2, title: "What to buy", addedDate: "", order: 0 },
  ];
  const action = fetchTodoLists.fulfilled(todos, "request_ID");

  const endState = tasksReducer({}, action);
  const keys = Object.keys(endState);

  expect(keys.length).toBe(2);
  expect(endState[todoListId1]).toStrictEqual([]);
  expect(endState[todoListId2]).toStrictEqual([]);
});

test('Tasks for specific todo list are set to app state correctly', () => {
  const action = fetchTasks.fulfilled(
    { todoId: todoListId1, tasks: startState[todoListId1] },
    "request_ID",
    todoListId1
  );

  const endState = tasksReducer({
    [todoListId1]: [],
    [todoListId2]: [],
  }, action);

  expect(endState[todoListId1].length).toBe(3);
  expect(endState[todoListId2].length).toBe(0);
});

test('Task entity status is set to loading while the task is being deleted', () => {
  const action = deleteTaskTC.pending("request_ID", { todoId: todoListId2, taskId: '2' });
  const endState = tasksReducer(startState, action);

  expect(endState[todoListId1][1].entityStatus).toBe("idle");
  expect(endState[todoListId2][1].entityStatus).toBe("loading");
});

test('Task entity status is reset when deleting the task fails', () => {
  const params = { todoId: todoListId2, taskId: '2' };
  const loadingState = tasksReducer(startState, deleteTaskTC.pending("request_ID", params));
  const action = deleteTaskTC.rejected(null, "request_ID", params, { message: "Some error" });
  const endState = tasksReducer(loadingState, action);

  expect(endState[todoListId2][1].entityStatus).toBe("idle");
  expect(endState[todoListId2].length).toBe(3);
});

test('All tasks are removed when user data is cleared', () => {
  const endState = tasksReducer(startState, clearDataAC());

  expect(endState).toEqual({});
});

test('Tasks are selected from the root state', () => {
  const store = setupStore({ tasks: startState });

  expect(selectTasks(store.getState())).toEqual(startState);
});
