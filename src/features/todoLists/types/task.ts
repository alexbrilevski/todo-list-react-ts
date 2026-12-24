import type { RequestStatus } from "@/common/types/requestStatus";

export const TaskStatuses = {
  New: 0,
  InProgress: 1,
  Completed: 2,
  Draft: 3,
} as const;

export type TaskStatus = typeof TaskStatuses[keyof typeof TaskStatuses];

export const TaskPriorities = {
  Low: 0,
  Middle: 1,
  High: 2,
  Urgent: 3,
  Later: 4,
} as const;

export type TaskPriority = typeof TaskPriorities[keyof typeof TaskPriorities];

export type TaskType = {
  id: string,
  todoListId: string,
  title: string,
  description: string | null,
  status: TaskStatus,
  priority: TaskPriority,
  addedDate: string,
  startDate: string | null,
  deadline: string | null,
  order: number,
};

export type TaskDomainType = TaskType & {
  entityStatus: RequestStatus,
};
