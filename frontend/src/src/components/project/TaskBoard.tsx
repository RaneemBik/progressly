import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { TaskColumn } from './TaskColumn';
import { TaskForm } from './TaskForm';
import { Task, TaskStatus } from '../../types';

export function TaskBoard() {
  const { state, dispatch } = useStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formStatus, setFormStatus] = useState<TaskStatus>('todo');
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  if (!state.currentProject) return null;

  const projectId = state.currentProject.id;

  const handleDrop = async (taskId: string, newStatus: TaskStatus) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;

    const updatedTask = { ...task, status: newStatus };
    dispatch({ type: 'UPDATE_TASK', payload: updatedTask });

    try {
      await api.tasks.update(taskId, { status: newStatus, projectId });
    } catch {
      dispatch({ type: 'UPDATE_TASK', payload: task }); // revert
    }
  };

  const handleAddTask = (status: TaskStatus) => {
    setTaskToEdit(null);
    setFormStatus(status);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setFormStatus(task.status);
    setIsFormOpen(true);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    // Optimistic
    dispatch({ type: 'DELETE_TASK', payload: taskId });
    try {
      await api.tasks.delete(taskId, projectId);
    } catch (err) {
      console.error('Failed to delete task:', err);
      // Reload tasks on failure
      const tasks = await api.tasks.getByProject(projectId);
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: { project: state.currentProject!, tasks, members: state.members } });
    }
  };

  const columns: { title: string; status: TaskStatus }[] = [
    { title: 'To Do', status: 'todo' },
    { title: 'In Progress', status: 'in_progress' },
    { title: 'Done', status: 'done' },
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="flex-grow overflow-x-auto pb-4">
        <div className="flex space-x-6 h-full min-h-[500px]">
          {columns.map(col => (
            <TaskColumn
              key={col.status}
              title={col.title}
              status={col.status}
              tasks={state.tasks.filter(t => t.status === col.status)}
              onDrop={handleDrop}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>
      </div>

      <TaskForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        projectId={projectId}
        initialStatus={formStatus}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}
