import React, { useEffect, useState } from 'react';
import { AlignLeft, Type, User, AlertCircle, ListTodo } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Task, TaskStatus, TaskPriority } from '../../types';
import { api } from '../../services/api';
import { useStore } from '../../store/useStore';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  initialStatus?: TaskStatus;
  taskToEdit?: Task | null;
}

export function TaskForm({ isOpen, onClose, projectId, initialStatus = 'todo', taskToEdit }: TaskFormProps) {
  const { state, dispatch } = useStore();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description || '');
      setStatus(taskToEdit.status);
      setPriority(taskToEdit.priority);
      setAssigneeId(taskToEdit.assigneeId || '');
    } else {
      setTitle(''); setDescription(''); setStatus(initialStatus); setPriority('medium'); setAssigneeId('');
    }
    setError('');
  }, [taskToEdit, initialStatus, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsLoading(true);
    setError('');
    try {
      if (taskToEdit) {
        const updated = await api.tasks.update(taskToEdit.id, {
          title: title.trim(), description: description.trim(), status, priority,
          assigneeId: assigneeId || undefined, projectId,
        });
        dispatch({ type: 'UPDATE_TASK', payload: updated });
      } else {
        const created = await api.tasks.create({
          projectId, title: title.trim(), description: description.trim(),
          status, priority, assigneeId: assigneeId || undefined,
        });
        dispatch({ type: 'ADD_TASK', payload: created });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save task');
    } finally {
      setIsLoading(false);
    }
  };

  const selectClass = "flex h-10 w-full rounded-md border border-brand-border bg-brand-surface/50 px-3 py-2 text-sm text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent appearance-none";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={taskToEdit ? 'Edit Task' : 'Create New Task'} maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <div className="p-3 rounded-md bg-brand-danger/10 border border-brand-danger/20 text-brand-danger text-sm">{error}</div>}
        <Input label="Task Title" required value={title} onChange={e => setTitle(e.target.value)}
          icon={<Type className="w-5 h-5" />} placeholder="What needs to be done?" autoFocus />
        <div>
          <label className="block text-sm font-medium text-brand-muted mb-1.5 flex items-center">
            <AlignLeft className="w-4 h-4 mr-1.5" />Description
          </label>
          <textarea className="flex w-full rounded-md border border-brand-border bg-brand-surface/50 px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted/50 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent resize-none h-24"
            value={description} onChange={e => setDescription(e.target.value)} placeholder="Add more details..." />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1.5 flex items-center">
              <ListTodo className="w-4 h-4 mr-1.5" />Status
            </label>
            <select value={status} onChange={e => setStatus(e.target.value as TaskStatus)} className={selectClass}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1.5 flex items-center">
              <AlertCircle className="w-4 h-4 mr-1.5" />Priority
            </label>
            <select value={priority} onChange={e => setPriority(e.target.value as TaskPriority)} className={selectClass}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-muted mb-1.5 flex items-center">
            <User className="w-4 h-4 mr-1.5" />Assignee
          </label>
          <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} className={selectClass}>
            <option value="">Unassigned</option>
            {state.members.map(m => <option key={m.id} value={m.userId}>{m.userName}</option>)}
          </select>
        </div>
        <div className="flex justify-end space-x-3 pt-4 mt-6 border-t border-brand-border">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{taskToEdit ? 'Save Changes' : 'Create Task'}</Button>
        </div>
      </form>
    </Modal>
  );
}
