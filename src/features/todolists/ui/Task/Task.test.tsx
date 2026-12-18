import { render } from "@testing-library/react";
import Task from "./Task";
import { TaskPriorities, TaskStatuses, type DomainTask } from "@/features/todolists/types/task";

describe('Task component', () => {
  it("Completed state matches the snapshot", () => {
    const mockTask: DomainTask = {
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
    const mockTask: DomainTask = {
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
