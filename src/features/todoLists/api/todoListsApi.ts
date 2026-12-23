import { baseInstance } from '@/common/api/instance';
import type { ResponseData } from '@/common/api/types';
import type { TodoListType } from '@/features/todoLists/types/todoList';
import type { TaskType, TaskPriority, TaskStatus } from '@/features/todoLists/types/task';

type GetTasksResponseData = {
  items: Array<TaskType>,
  totalCount: number,
  error: string | null,
};

export type UpdateTaskRequestData = {
  title: string,
  description: string | null,
  status: TaskStatus,
  priority: TaskPriority,
  startDate: string | null,
  deadline: string | null,
};

export const todoListsApi = {
  getTodoLists() {
    return baseInstance
      .get<Array<TodoListType>>('todo-lists');
  },
  createTodoList(title: string) {
    const payload = { title };

    return baseInstance
      .post<ResponseData<{ item: TodoListType }>>('todo-lists', payload);
  },
  deleteTodoList(id: string) {
    return baseInstance
      .delete<ResponseData>(`todo-lists/${id}`);
  },
  updateTodoListTitle(id: string, title: string) {
    const payload = { title };

    return baseInstance
      .put<ResponseData>(`todo-lists/${id}`, payload);
  },
  getTasks(todoListId: string) {
    return baseInstance
      .get<GetTasksResponseData>(`todo-lists/${todoListId}/tasks`);
  },
  createTask(todoListId: string, title: string) {
    const payload = { title };

    return baseInstance
      .post<ResponseData<{ item: TaskType }>>(`todo-lists/${todoListId}/tasks`, payload);
  },
  deleteTask(todoListId: string, taskId: string) {
    return baseInstance
      .delete<ResponseData>(`todo-lists/${todoListId}/tasks/${taskId}`);
  },
  updateTask(todoListId: string, taskId: string, taskModel: UpdateTaskRequestData) {
    return baseInstance
      .put<ResponseData<{ item: TaskType }>>(`todo-lists/${todoListId}/tasks/${taskId}`, taskModel);
  },
};
