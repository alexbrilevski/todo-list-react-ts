import { useCallback, useEffect, type FC } from "react";
import { Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import type { TodoListFilterValues } from "@/features/todolists/types/todo";
import {
  addTaskTC,
  deleteTaskTC,
  fetchTasks,
  selectTasks,
  updateTaskTC,
} from "@/features/todolists/model/tasksSlice";
import type { TaskStatus } from "@/features/todolists/types/task";
import {
  addTodoListTC,
  changeTodoListFilterAC,
  changeTodoListTitleTC,
  fetchTodoLists,
  removeTodoListTC,
  selectTodoLists,
} from "@/features/todolists/model/todoListsSlice";
import { selectIsLoggedIn } from "@/features/auth/model/authSlice";
import { Grid, Paper } from "@mui/material";
import ToDoList from "./ToDoList";
import AddItemForm from "@/common/components/AddItemForm/AddItemForm";

type ToDoListsListProps = {
  isDemo?: boolean,
};

const ToDoListsList: FC<ToDoListsListProps> = ({ isDemo = false }) => {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const todos = useAppSelector(selectTodoLists);
  const tasks = useAppSelector(selectTasks);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (isDemo || !isLoggedIn) return;

    const loadTodoListsWithTasks = async () => {
      const action = await dispatch(fetchTodoLists());

      if (fetchTodoLists.fulfilled.match(action)) {
        action.payload.forEach(todo => dispatch(fetchTasks(todo.id)));
      }
    };

    loadTodoListsWithTasks();
  }, [dispatch, isDemo, isLoggedIn]);

  const addTodoList = useCallback((title: string) => {
    dispatch(addTodoListTC(title));
  }, [dispatch]);

  const changeTodoListTitle = useCallback((id: string, title: string) => {
    dispatch(changeTodoListTitleTC({id, title}));
  }, [dispatch]);

  const changeTodoListFilter = useCallback((id: string, filter: TodoListFilterValues) => {
    dispatch(changeTodoListFilterAC({id, filter}));
  }, [dispatch]);

  const removeTodoList = useCallback((id: string) => {
    dispatch(removeTodoListTC(id));
  }, [dispatch]);

  const addTask = useCallback((todoId: string, title: string) => {
    dispatch(addTaskTC({ todoId, title }));
  }, [dispatch]);

  const changeTaskTitle = useCallback((todoId: string, taskId: string, title: string) => {
    dispatch(updateTaskTC({ todoId, taskId, model: { title } }));
  }, [dispatch]);

  const changeTaskStatus = useCallback((todoId: string, taskId: string, status: TaskStatus) => {
    dispatch(updateTaskTC({ todoId, taskId, model: { status } }));
  }, [dispatch]);

  const removeTask = useCallback((todoId: string, taskId: string) => {
    dispatch(deleteTaskTC({ todoId, taskId }));
  }, [dispatch]);

  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }

  return (
    <>
      <Grid container style={{ padding: "20px" }}>
        <AddItemForm addItem={addTodoList} />
      </Grid>
      <Grid container spacing={3} style={{ padding: "20px" }}>
        {todos.map(todo => {
          return (
            <Grid key={todo.id}>
              <Paper style={{ padding: "10px" }}>
                <ToDoList
                  todo={todo}
                  tasks={tasks[todo.id]}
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

export default ToDoListsList;
