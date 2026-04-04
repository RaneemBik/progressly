import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, FolderKanban, GitBranch } from 'lucide-react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { Sidebar } from '../components/layout/Sidebar';
import { StatsCards } from '../components/dashboard/StatsCards';
import { ProjectCard } from '../components/dashboard/ProjectCard';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';

export function Dashboard() {
  const { state, dispatch } = useStore();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [dependencyMode, setDependencyMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  useEffect(() => {
    if (state.isAuthenticated) loadProjects();
  }, [state.isAuthenticated]);

  const loadProjects = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const projects = await api.projects.getAll();
      dispatch({ type: 'SET_PROJECTS', payload: projects });
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setIsCreating(true); setCreateError('');
    try {
      const project = await api.projects.create({ name: newProjectName.trim(), description: newProjectDesc.trim(), dependencyMode });
      dispatch({ type: 'ADD_PROJECT', payload: project });
      setIsCreateModalOpen(false);
      setNewProjectName(''); setNewProjectDesc(''); setDependencyMode(false);
    } catch (err: any) {
      setCreateError(err.message || 'Failed to create project');
    } finally {
      setIsCreating(false);
    }
  };

  if (!state.isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-brand-dark pt-16">
      <Sidebar />
      <main className="md:ml-64 p-6 lg:p-8 min-h-[calc(100vh-4rem)]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white font-display">Welcome back, {state.user?.name?.split(' ')[0]}!</h1>
              <p className="text-brand-muted mt-1">Here's what's happening with your projects today.</p>
            </div>
            <Button onClick={() => setIsCreateModalOpen(true)} icon={<Plus className="w-4 h-4" />}>New Project</Button>
          </div>

          <StatsCards />

          <div className="mt-10">
            <h2 className="text-lg font-semibold text-white mb-6 flex items-center">
              <FolderKanban className="w-5 h-5 mr-2 text-brand-accent" />Your Projects
            </h2>
            {state.projects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {state.projects.map((project, index) => (
                  <ProjectCard key={project.id} project={project} index={index} />
                ))}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center border-dashed border-2 border-brand-border">
                <div className="w-16 h-16 bg-brand-surface rounded-full flex items-center justify-center mb-4">
                  <FolderKanban className="w-8 h-8 text-brand-muted" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">No projects yet</h3>
                <p className="text-brand-muted mb-6 max-w-md">Create your first project to start organizing tasks and collaborating with your team.</p>
                <Button onClick={() => setIsCreateModalOpen(true)} icon={<Plus className="w-4 h-4" />}>Create First Project</Button>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      <Modal isOpen={isCreateModalOpen} onClose={() => { setIsCreateModalOpen(false); setCreateError(''); }} title="Create New Project">
        <form onSubmit={handleCreateProject} className="space-y-5">
          {createError && <div className="p-3 rounded-md bg-brand-danger/10 border border-brand-danger/20 text-brand-danger text-sm">{createError}</div>}

          <Input label="Project Name" required value={newProjectName} onChange={e => setNewProjectName(e.target.value)} placeholder="e.g., Website Redesign" autoFocus />

          <div>
            <label className="block text-sm font-medium text-brand-muted mb-1.5">Description (Optional)</label>
            <textarea className="flex w-full rounded-md border border-brand-border bg-brand-surface/50 px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted/50 focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-transparent resize-none h-20"
              value={newProjectDesc} onChange={e => setNewProjectDesc(e.target.value)} placeholder="What is this project about?" />
          </div>

          {/* Dependency Mode Toggle */}
          <div className={`rounded-xl p-4 border transition-all duration-200 cursor-pointer ${dependencyMode ? 'bg-brand-accent/15 border-brand-accent/50' : 'bg-brand-surface/50 border-brand-border hover:border-brand-accent/30'}`}
            onClick={() => setDependencyMode(!dependencyMode)}>
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${dependencyMode ? 'bg-brand-accent/30' : 'bg-brand-surface'}`}>
                <GitBranch className={`w-5 h-5 ${dependencyMode ? 'text-brand-highlight' : 'text-brand-muted'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Task Dependencies</p>
                  <div className={`w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-0.5 flex-shrink-0 ${dependencyMode ? 'bg-brand-accent' : 'bg-brand-border'}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${dependencyMode ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <p className="text-xs text-brand-muted mt-1">
                  {dependencyMode
                    ? 'Tasks form a chain — each task must be completed before the next can begin.'
                    : 'Tasks are independent — anyone can update any task in any order.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-brand-border">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating}>Create Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
