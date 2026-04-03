import React from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, AlignLeft, MessageSquare } from 'lucide-react';
import { Task } from '../../types';
interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}
export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('taskId', task.id);
    e.dataTransfer.effectAllowed = 'move';
    // Small delay to allow the drag image to be generated before hiding the original
    setTimeout(() => {
      const el = e.target as HTMLElement;
      el.style.opacity = '0.5';
    }, 0);
  };
  const handleDragEnd = (e: React.DragEvent) => {
    const el = e.target as HTMLElement;
    el.style.opacity = '1';
  };
  const priorityColors = {
    low: 'bg-blue-500',
    medium: 'bg-brand-warning',
    high: 'bg-brand-danger'
  };
  return (
    <motion.div
      layout
      initial={{
        opacity: 0,
        y: 10
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      exit={{
        opacity: 0,
        scale: 0.9
      }}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onEdit(task)}
      className="glass-panel p-4 rounded-lg cursor-grab active:cursor-grabbing group hover:border-brand-accent/50 transition-colors relative">
      
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2">
          <div
            className={`w-2 h-2 rounded-full ${priorityColors[task.priority]}`}
            title={`Priority: ${task.priority}`} />
          
          <span className="text-xs font-medium text-brand-muted uppercase tracking-wider">
            {task.id.substring(0, 6)}
          </span>
        </div>

        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-1 rounded text-brand-muted hover:text-brand-highlight hover:bg-brand-surface">
            
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="p-1 rounded text-brand-muted hover:text-brand-danger hover:bg-brand-danger/10">
            
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <h4 className="text-sm font-medium text-white mb-3 leading-snug">
        {task.title}
      </h4>

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-brand-border/50">
        <div className="flex items-center space-x-3 text-brand-muted">
          {task.description && <AlignLeft className="w-3.5 h-3.5" />}
        </div>

        {task.assigneeName ?
        <div
          className="w-6 h-6 rounded-full bg-brand-accent/20 border border-brand-accent/50 flex items-center justify-center text-xs font-medium text-brand-highlight"
          title={`Assigned to ${task.assigneeName}`}>
          
            {task.assigneeName.charAt(0).toUpperCase()}
          </div> :

        <div
          className="w-6 h-6 rounded-full border border-dashed border-brand-border flex items-center justify-center"
          title="Unassigned">
          
            <span className="text-[10px] text-brand-muted">?</span>
          </div>
        }
      </div>
    </motion.div>);

}