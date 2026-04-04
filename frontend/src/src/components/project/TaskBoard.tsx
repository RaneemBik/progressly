import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { TaskColumn } from './TaskColumn';
import { TaskForm } from './TaskForm';
import { Task, TaskStatus } from '../../types';

export function TaskBoard() {
  const { state, dispatch } = useStore();
  const [isFormOpen, setIsFormOpen]   = useState(false);
  const [taskToEdit, setTaskToEdit]   = useState<Task | null>(null);
  const [dropError, setDropError]     = useState<string | null>(null);

  if (!state.currentProject) return null;
  const projectId = state.currentProject.id;

  // After any status change, re-fetch all tasks to get fresh isBlocked values
  const refreshTasks = async () => {
    const tasks = await api.tasks.getByProject(projectId);
    dispatch({ type: 'SET_CURRENT_PROJECT', payload: { project: state.currentProject!, tasks, members: state.members } });
  };

  const handleDrop = async (taskId: string, newStatus: TaskStatus) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;

    // Optimistic update
    dispatch({ type: 'UPDATE_TASK', payload: { ...task, status: newStatus } });
    setDropError(null);

    try {
      await api.tasks.update(taskId, { status: newStatus, projectId });
      await refreshTasks(); // get real isBlocked state back
    } catch (err: any) {
      // Revert optimistic update
      dispatch({ type: 'UPDATE_TASK', payload: task });
      setDropError(err.message || 'Cannot move this task right now.');
      setTimeout(() => setDropError(null), 4000);
    }
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleAddTask = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    dispatch({ type: 'DELETE_TASK', payload: taskId });
    try {
      await api.tasks.delete(taskId, projectId);
      await refreshTasks();
    } catch (err) {
      console.error('Delete failed:', err);
      await refreshTasks();
    }
  };

  const columns: { title: string; status: TaskStatus }[] = [
    { title: 'To Do',       status: 'todo'        },
    { title: 'In Progress', status: 'in_progress'  },
    { title: 'Done',        status: 'done'         },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Drop error toast */}
      {dropError && (
        <div className="mb-3 flex-shrink-0 px-4 py-3 rounded-xl bg-brand-danger/10 border border-brand-danger/40 text-brand-danger text-sm flex items-center space-x-2">
          <span className="text-lg">🔒</span>
          <span>{dropError}</span>
        </div>
      )}

      <div className="flex-grow overflow-x-auto pb-4">
        <div className="flex space-x-5 h-full min-h-[500px]">
          {columns.map(col => (
            <TaskColumn
              key={col.status}
              title={col.title}
              status={col.status}
              tasks={state.tasks.filter(t => t.status === col.status)}
              allTasks={state.tasks}
              onDrop={handleDrop}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              dependencyMode={state.currentProject?.dependencyMode ?? false}
            />
          ))}
        </div>
      </div>

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setTaskToEdit(null); }}
        projectId={projectId}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}
