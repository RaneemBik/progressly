import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FolderKanban, CheckSquare, Users, ChevronRight, Trash2 } from 'lucide-react';
import { Project } from '../../types';
import { api } from '../../services/api';
import { useStore } from '../../store/useStore';

interface Props { project: Project; index: number; }

const ACCENT_CLASSES = [
  { bar: 'bg-brand-accent',   icon: 'text-brand-highlight',  ring: 'bg-brand-accent/15' },
  { bar: 'bg-brand-secondary',icon: 'text-brand-secondary',  ring: 'bg-brand-secondary/15' },
  { bar: 'bg-sky-500',        icon: 'text-sky-400',          ring: 'bg-sky-500/15' },
  { bar: 'bg-violet-500',     icon: 'text-violet-400',       ring: 'bg-violet-500/15' },
  { bar: 'bg-amber-500',      icon: 'text-amber-400',        ring: 'bg-amber-500/15' },
];

export function ProjectCard({ project, index }: Props) {
  const { state, dispatch } = useStore();
  const [deleting, setDeleting] = useState(false);
  // navigation not used here; kept out to avoid unused variable
  const ac = ACCENT_CLASSES[project.id.charCodeAt(project.id.length - 1) % ACCENT_CLASSES.length];

  // Check if current user is owner
  const isOwner = state.user && project.ownerId === state.user.id;

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Delete "${project.name}"? This will also delete all tasks and members.`)) return;
    setDeleting(true);
    try {
      await api.projects.delete(project.id);
      dispatch({ type: 'SET_PROJECTS', payload: state.projects.filter(p => p.id !== project.id) });
    } catch (err: any) {
      alert(err.message || 'Failed to delete project');
      setDeleting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.08 }}>
      <Link to={`/projects/${project.id}`} className="block h-full">
        <div className="glass-panel h-full p-6 rounded-xl hover:border-brand-accent/60 transition-all duration-300 group flex flex-col relative overflow-hidden">
          <div className={`absolute top-0 left-0 right-0 h-0.5 ${ac.bar}`} />

          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-lg ${ac.ring} flex items-center justify-center`}>
                <FolderKanban className={`w-5 h-5 ${ac.icon}`} />
              </div>
              <h3 className="text-base font-semibold text-white group-hover:text-brand-highlight transition-colors line-clamp-1 font-display">
                {project.name}
              </h3>
            </div>
            <div className="flex items-center space-x-1">
              {isOwner && (
                <button onClick={handleDelete} disabled={deleting}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-brand-muted hover:text-brand-danger hover:bg-brand-danger/10 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <div className="w-7 h-7 rounded-full bg-brand-surface flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="w-3.5 h-3.5 text-brand-muted" />
              </div>
            </div>
          </div>

          <p className="text-sm text-brand-muted mb-6 flex-grow line-clamp-2 leading-relaxed">
            {project.description || 'No description provided.'}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-brand-border/50">
            <div className="flex items-center space-x-4 text-xs text-brand-muted">
              <div className="flex items-center space-x-1.5" title="Tasks">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>{project.taskCount} tasks</span>
              </div>
              <div className="flex items-center space-x-1.5" title="Members">
                <Users className="w-3.5 h-3.5" />
                <span>{project.memberCount} members</span>
              </div>
            </div>
            <div className="text-xs text-brand-muted/50">{new Date(project.createdAt).toLocaleDateString()}</div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
