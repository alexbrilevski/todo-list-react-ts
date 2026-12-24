import { memo, useCallback, type FC, type ChangeEvent } from 'react';
import { TaskStatuses, type TaskStatus, type TaskDomainType } from '@/features/todoLists/types/task';
import EditableSpan from '@/common/components/EditableSpan/EditableSpan';
import { Checkbox, IconButton } from '@mui/material';
import { Delete } from '@mui/icons-material';

type TaskProps = {
  task: TaskDomainType,
  changeTaskTitle: (todoListId: string, id: string, title: string) => void,
  changeTaskStatus: (todoListId: string, id: string, status: TaskStatus) => void,
  removeTask: (todoListId: string, id: string) => void,
};

const Task: FC<TaskProps> = memo(({
  task,
  changeTaskTitle,
  changeTaskStatus,
  removeTask,
}) => {
  const { id, todoListId, title, status, entityStatus } = task;

  const onChangeTaskTitle = useCallback((title: string) => {
    changeTaskTitle(todoListId, id, title);
  }, [changeTaskTitle, todoListId, id]);

  const onChangeTaskStatus = (e: ChangeEvent<HTMLInputElement>) => {
    const newStatus = e.target.checked ? TaskStatuses.Completed : TaskStatuses.New;
    changeTaskStatus(todoListId, id, newStatus);
  };

  return (
    <div className={status === TaskStatuses.Completed ? 'is-done' : undefined}>
      <Checkbox
        color="primary"
        checked={status === TaskStatuses.Completed}
        onChange={onChangeTaskStatus}
        disabled={entityStatus === 'loading'}
      />
      <EditableSpan
        text={title}
        onChangeText={onChangeTaskTitle}
        disabled={entityStatus === 'loading'}
      />
      <IconButton
        onClick={() => removeTask(todoListId, id)}
        disabled={entityStatus === 'loading'}
      >
        <Delete />
      </IconButton>
    </div>
  );
});

export default Task;
