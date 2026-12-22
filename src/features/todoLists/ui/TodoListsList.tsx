import { useCallback, useEffect, type FC } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import type { TodoListFilterValues } from "@/features/todoLists/types/todoList";
import {
  addTaskTC,
  deleteTaskTC,
  fetchTasksTC,
  selectTasks,
  updateTaskTC,
} from "@/features/todoLists/model/tasksSlice";
import type { TaskStatus } from "@/features/todoLists/types/task";
import {
  addTodoListTC,
  changeTodoListFilterAC,
  updateTodoListTitleTC,
  fetchTodoListsTC,
  deleteTodoListTC,
  selectTodoLists,
} from "@/features/todoLists/model/todoListsSlice";
import { Grid, Paper } from "@mui/material";
import TodoList from "./TodoList";
import AddItemForm from "@/common/components/AddItemForm/AddItemForm";

type TodoListsListProps = {
  isDemo?: boolean,
};

const TodoListsList: FC<TodoListsListProps> = ({ isDemo = false }) => {
  const todoLists = useAppSelector(selectTodoLists);
  const tasks = useAppSelector(selectTasks);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isDemo) return;

    const loadTodoListsWithTasks = async () => {
      const action = await dispatch(fetchTodoListsTC());

      if (fetchTodoListsTC.fulfilled.match(action)) {
        action.payload.forEach(todoList => dispatch(fetchTasksTC(todoList.id)));
      }
    };

    loadTodoListsWithTasks();
  }, [dispatch, isDemo]);

  const addTodoList = useCallback((title: string) => {
    dispatch(addTodoListTC(title));
  }, [dispatch]);

  const changeTodoListTitle = useCallback((id: string, title: string) => {
    dispatch(updateTodoListTitleTC({id, title}));
  }, [dispatch]);

  const changeTodoListFilter = useCallback((id: string, filter: TodoListFilterValues) => {
    dispatch(changeTodoListFilterAC({id, filter}));
  }, [dispatch]);

  const removeTodoList = useCallback((id: string) => {
    dispatch(deleteTodoListTC(id));
  }, [dispatch]);

  const addTask = useCallback((todoListId: string, title: string) => {
    dispatch(addTaskTC({ todoListId, title }));
  }, [dispatch]);

  const changeTaskTitle = useCallback((todoListId: string, taskId: string, title: string) => {
    dispatch(updateTaskTC({ todoListId, taskId, model: { title } }));
  }, [dispatch]);

  const changeTaskStatus = useCallback((todoListId: string, taskId: string, status: TaskStatus) => {
    dispatch(updateTaskTC({ todoListId, taskId, model: { status } }));
  }, [dispatch]);

  const removeTask = useCallback((todoListId: string, taskId: string) => {
    dispatch(deleteTaskTC({ todoListId, taskId }));
  }, [dispatch]);

  return (
    <>
      <Grid container style={{ padding: "20px" }}>
        <AddItemForm addItem={addTodoList} />
      </Grid>
      <Grid container spacing={3} style={{ padding: "20px" }}>
        {todoLists.map(todoList => {
          return (
            <Grid key={todoList.id}>
              <Paper style={{ padding: "10px" }}>
                <TodoList
                  todoList={todoList}
                  tasks={tasks[todoList.id]}
                  changeTodoListTitle={changeTodoListTitle}
                  removeTodoList={removeTodoList}
                  addTask={addTask}
                  changeTaskTitle={changeTaskTitle}
                  changeTaskStatus={changeTaskStatus}
                  removeTask={removeTask}
                  changeFilter={changeTodoListFilter}
                />
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </>
  );
};

export default TodoListsList;
