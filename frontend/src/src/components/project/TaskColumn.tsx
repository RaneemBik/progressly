import React, { useState } from 'react';
import { Task, TaskStatus } from '../../types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';
interface TaskColumnProps {
  title: string;
  status: TaskStatus;
  tasks: Task[];
  onDrop: (taskId: string, newStatus: TaskStatus) => void;
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}
export function TaskColumn({
  title,
  status,
  tasks,
  onDrop,
  onAddTask,
  onEditTask,
  onDeleteTask
}: TaskColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onDrop(taskId, status);
    }
  };
  const statusColors = {
    todo: 'bg-brand-muted',
    in_progress: 'bg-brand-warning',
    done: 'bg-brand-secondary'
  };
  return (
    <div className="flex flex-col h-full min-w-[300px] max-w-[350px] w-full flex-shrink-0">
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center space-x-2">
          <div className={`w-2.5 h-2.5 rounded-full ${statusColors[status]}`} />
          <h3 className="font-semibold text-white">{title}</h3>
          <span className="bg-brand-surface text-xs px-2 py-0.5 rounded-full text-brand-muted border border-brand-border">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(status)}
          className="p-1 rounded hover:bg-brand-surface text-brand-muted hover:text-brand-text transition-colors">
          
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div
        className={`flex-grow rounded-xl p-2 transition-colors duration-200 overflow-y-auto space-y-3
          ${isDragOver ? 'bg-brand-surface/80 border-2 border-dashed border-brand-accent/50' : 'bg-brand-surface/30 border-2 border-transparent'}
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}>
        
        {tasks.map((task) =>
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEditTask}
          onDelete={onDeleteTask} />

        )}

        {tasks.length === 0 && !isDragOver &&
        <div className="h-24 border-2 border-dashed border-brand-border/50 rounded-lg flex items-center justify-center text-sm text-brand-muted/50">
            Drop tasks here
          </div>
        }
      </div>
    </div>);

}