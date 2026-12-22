import { render } from "@testing-library/react";
import Task from "./Task";
import { TaskPriorities, TaskStatuses, type TaskDomainType } from "@/features/todoLists/types/task";

describe('Task component', () => {
  it("Completed state matches the snapshot", () => {
    const mockTask: TaskDomainType = {
      id: "t1", title: "Title", todoListId: "td1", description: "",
      status: TaskStatuses.Completed, priority: TaskPriorities.Low,
      startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
    };
    const { asFragment } = render(
      <Task
        task={mockTask}
        changeTaskTitle={() => { }}
        changeTaskStatus={() => { }}
        removeTask={() => { }}
      />
    );

    expect(asFragment()).toMatchSnapshot();
  });

  it("Active state matches the snapshot", () => {
    const mockTask: TaskDomainType = {
      id: "t1", title: "Title", todoListId: "td1", description: "",
      status: TaskStatuses.New, priority: TaskPriorities.Low,
      startDate: "", deadline: "", addedDate: "", order: 0, entityStatus: "idle",
    };
    const { asFragment } = render(
      <Task
        task={mockTask}
        changeTaskTitle={() => { }}
        changeTaskStatus={() => { }}
        removeTask={() => { }}
      />
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
