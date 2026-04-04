import { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Users, Loader2, X, GitBranch, Mail, Settings } from 'lucide-react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { Sidebar } from '../components/layout/Sidebar';
import { TaskBoard } from '../components/project/TaskBoard';
import { MemberList } from '../components/project/MemberList';
import DependencyGraph from '../components/project/DependencyGraph';
import ProjectInvitations from '../components/project/ProjectInvitations';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { DependencyGraph as DependencyGraphType } from '../types';

type TabType = 'tasks' | 'dependencies' | 'invitations';

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const [isLoading, setIsLoading]         = useState(true);
  const [error, setError]                 = useState('');
  const [showMembers, setShowMembers]     = useState(false);
  const [activeTab, setActiveTab]         = useState<TabType>('tasks');
  const [depGraph, setDepGraph]           = useState<DependencyGraphType | null>(null);
  const [depGraphLoading, setDepGraphLoading] = useState(false);
  const [userRole, setUserRole]           = useState<string>('member');
  const [showSettings, setShowSettings]   = useState(false);
  const [togglingDep, setTogglingDep]     = useState(false);

  useEffect(() => { if (id && state.isAuthenticated) loadProjectData(id); }, [id, state.isAuthenticated]);
  useEffect(() => { if (activeTab === 'dependencies' && id) loadDepGraph(id); }, [activeTab, id]);

  // Reload graph when tasks change (so it stays in sync)
  useEffect(() => {
    if (activeTab === 'dependencies' && id) loadDepGraph(id);
  }, [state.tasks]);

  const loadProjectData = async (projectId: string) => {
    setIsLoading(true); setError('');
    try {
      const [project, tasks, members] = await Promise.all([
        api.projects.getById(projectId),
        api.tasks.getByProject(projectId),
        api.members.getByProject(projectId),
      ]);
      const me = members.find(m => m.userId === state.user?.id);
      if (me) setUserRole(me.role);
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: { project, tasks, members } });
    } catch (err: any) {
      setError(err.message || 'Project not found or access denied.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDepGraph = async (projectId: string) => {
    setDepGraphLoading(true);
    try {
      const graph = await api.tasks.getGraph(projectId);
      setDepGraph(graph);
    } catch (err) {
      console.error('Failed to load graph:', err);
    } finally {
      setDepGraphLoading(false);
    }
  };

  const handleToggleDependencyMode = async () => {
    if (!state.currentProject || !id) return;
    setTogglingDep(true);
    try {
      const updated = await api.projects.update(id, { dependencyMode: !state.currentProject.dependencyMode });
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: { project: updated, tasks: state.tasks, members: state.members } });
    } catch (err: any) {
      alert(err.message || 'Failed to update project');
    } finally {
      setTogglingDep(false);
    }
  };

  if (!state.isAuthenticated) return <Navigate to="/login" replace />;

  if (isLoading) return (
    <div className="min-h-screen bg-brand-dark pt-16 flex items-center justify-center">
      <Sidebar />
      <div className="flex flex-col items-center text-brand-muted space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-accent" />
        <p className="text-sm">Loading project…</p>
      </div>
    </div>
  );

  if (error || !state.currentProject) return (
    <div className="min-h-screen bg-brand-dark pt-16">
      <Sidebar />
      <main className="md:ml-64 p-8 flex flex-col items-center justify-center h-[calc(100vh-4rem)]">
        <div className="glass-panel p-8 rounded-xl text-center max-w-md">
          <h2 className="text-xl font-bold text-white mb-2">Oops!</h2>
          <p className="text-brand-muted mb-6">{error || 'Project not found'}</p>
          <Link to="/dashboard"><Button icon={<ArrowLeft className="w-4 h-4" />}>Back to Dashboard</Button></Link>
        </div>
      </main>
    </div>
  );

  const depMode = state.currentProject.dependencyMode;
  const isOwner = userRole === 'owner';

  return (
    <div className="min-h-screen bg-brand-dark pt-16 flex flex-col overflow-hidden">
      <Sidebar />
      <main className="md:ml-64 flex-grow flex flex-col h-[calc(100vh-4rem)] overflow-hidden">

        {/* Top bar */}
        <div className="border-b border-brand-border bg-brand-surface/60 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-4 flex-shrink-0 z-10">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-center space-x-3 min-w-0">
              <Link to="/dashboard" className="text-brand-muted hover:text-white transition-colors flex-shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center space-x-2 flex-wrap gap-1">
                  <h1 className="text-xl font-bold text-white font-display truncate">{state.currentProject.name}</h1>
                  <span className="flex-shrink-0 bg-brand-accent/20 text-brand-highlight text-xs px-2 py-0.5 rounded-full border border-brand-accent/30">Active</span>
                  {depMode && (
                    <span className="flex-shrink-0 flex items-center space-x-1 bg-violet-500/15 text-violet-400 text-xs px-2 py-0.5 rounded-full border border-violet-500/30">
                      <GitBranch className="w-3 h-3" /><span>Dependencies On</span>
                    </span>
                  )}
                </div>
                {state.currentProject.description && (
                  <p className="text-xs text-brand-muted truncate mt-0.5 max-w-lg">{state.currentProject.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2 flex-shrink-0">
              {isOwner && (
                <Button variant="ghost" size="sm" className="px-2" onClick={() => setShowSettings(true)}>
                  <Settings className="w-4 h-4" />
                </Button>
              )}
              <Button variant={showMembers ? 'primary' : 'secondary'} size="sm"
                icon={<Users className="w-4 h-4" />} onClick={() => setShowMembers(!showMembers)}>
                <span className="hidden sm:inline">Team</span>
                <span className="ml-1.5 bg-brand-dark/40 px-1.5 py-0.5 rounded text-xs">{state.members.length}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-brand-border bg-brand-surface/30 px-4 sm:px-6 lg:px-8 flex-shrink-0">
          <div className="flex space-x-6 overflow-x-auto">
            {([
              { id: 'tasks',        label: 'Tasks',        always: true },
              { id: 'dependencies', label: 'Dependency Graph', icon: <GitBranch className="w-3.5 h-3.5" />, always: true },
              { id: 'invitations',  label: 'Invitations',  icon: <Mail className="w-3.5 h-3.5" />, always: false },
            ] as const).map(tab => {
              if (!tab.always && userRole === 'member') return null;
              return (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-1.5
                    ${activeTab === tab.id ? 'border-brand-accent text-white' : 'border-transparent text-brand-muted hover:text-white'}`}>
                  {tab.icon}{tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow flex overflow-hidden relative">
          <div className={`flex-grow p-4 sm:p-6 overflow-auto transition-all duration-300 ${showMembers ? 'mr-72' : ''}`}>
            {activeTab === 'tasks' && <TaskBoard />}

            {activeTab === 'dependencies' && (
              <div className="h-full flex flex-col space-y-3" style={{ minHeight: 500 }}>
                {/* Dependency mode info banner */}
                <div className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm flex-shrink-0
                  ${depMode ? 'bg-violet-500/10 border-violet-500/30 text-violet-300' : 'bg-brand-surface/50 border-brand-border text-brand-muted'}`}>
                  <div className="flex items-center space-x-2">
                    <GitBranch className="w-4 h-4 flex-shrink-0" />
                    <span>
                      {depMode
                        ? 'Dependency mode is ON — tasks must be completed in order.'
                        : 'Dependency mode is OFF — tasks can be updated freely.'}
                    </span>
                  </div>
                  {isOwner && (
                    <button onClick={handleToggleDependencyMode} disabled={togglingDep}
                      className="ml-3 text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors hover:bg-white/10 flex-shrink-0"
                      style={{ borderColor: depMode ? '#7c3aed55' : '#1C3D35' }}>
                      {togglingDep ? '…' : depMode ? 'Turn Off' : 'Turn On'}
                    </button>
                  )}
                </div>

                <div className="flex-1" style={{ minHeight: 450 }}>
                  {depGraphLoading ? (
                    <div className="h-full flex items-center justify-center">
                      <Loader2 className="w-8 h-8 animate-spin text-brand-accent" />
                    </div>
                  ) : (
                    <DependencyGraph
                      nodes={depGraph?.nodes || []}
                      edges={depGraph?.edges || []}
                      onNodeClick={() => {}}
                    />
                  )}
                </div>
              </div>
            )}

            {activeTab === 'invitations' && <ProjectInvitations />}
          </div>

          <AnimatePresence>
            {showMembers && (
              <motion.div initial={{ x: 288, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 288, opacity: 0 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
                className="absolute right-0 top-0 bottom-0 w-72 bg-brand-dark border-l border-brand-border z-20 shadow-[-8px_0_24px_rgba(0,0,0,0.4)]">
                <button onClick={() => setShowMembers(false)}
                  className="absolute top-3 right-3 p-1 rounded text-brand-muted hover:text-white hover:bg-brand-surface">
                  <X className="w-4 h-4" />
                </button>
                <MemberList />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Settings modal (owner only) */}
      <Modal isOpen={showSettings} onClose={() => setShowSettings(false)} title="Project Settings">
        <div className="space-y-5">
          {/* Dependency mode toggle */}
          <div className={`rounded-xl p-4 border transition-all cursor-pointer ${depMode ? 'bg-violet-500/10 border-violet-500/40' : 'bg-brand-surface/50 border-brand-border hover:border-brand-accent/30'}`}
            onClick={handleToggleDependencyMode}>
            <div className="flex items-start space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${depMode ? 'bg-violet-500/20' : 'bg-brand-surface'}`}>
                <GitBranch className={`w-5 h-5 ${depMode ? 'text-violet-400' : 'text-brand-muted'}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">Task Dependency Mode</p>
                  <div className={`w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${depMode ? 'bg-violet-600' : 'bg-brand-border'}`}>
                    <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${depMode ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </div>
                <p className="text-xs text-brand-muted mt-1">
                  {depMode
                    ? 'ON — Task B cannot start until Task A is done. Dependencies are enforced.'
                    : 'OFF — Tasks are independent. Any task can be updated in any order.'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-brand-border">
            <Button variant="ghost" onClick={() => setShowSettings(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
