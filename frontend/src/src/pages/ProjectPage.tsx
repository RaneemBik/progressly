import { useEffect, useState } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Users, Loader2, Settings, X, Menu, GitBranch, Mail } from 'lucide-react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { Sidebar } from '../components/layout/Sidebar';
import { TaskBoard } from '../components/project/TaskBoard';
import { MemberList } from '../components/project/MemberList';
import DependencyGraph from '../components/project/DependencyGraph';
import ProjectInvitations from '../components/project/ProjectInvitations';
import { Button } from '../components/ui/Button';
import { DependencyGraph as DependencyGraphType } from '../types';

type TabType = 'tasks' | 'dependencies' | 'invitations';

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMembers, setShowMembers] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [dependencyGraph, setDependencyGraph] = useState<DependencyGraphType | null>(null);
  const [userRole, setUserRole] = useState<string>('member');

  useEffect(() => {
    if (id && state.isAuthenticated) loadProjectData(id);
  }, [id, state.isAuthenticated]);

  useEffect(() => {
    if (activeTab === 'dependencies' && id) {
      loadDependencyGraph(id);
    }
  }, [activeTab, id]);

  const loadProjectData = async (projectId: string) => {
    setIsLoading(true);
    setError('');
    try {
      const [project, tasks, members] = await Promise.all([
        api.projects.getById(projectId),
        api.tasks.getByProject(projectId),
        api.members.getByProject(projectId),
      ]);
      
      // Find current user's role
      const currentUserMember = members.find(m => m.userId === state.user?.id);
      if (currentUserMember) {
        setUserRole(currentUserMember.role);
      }
      
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: { project, tasks, members } });
    } catch (err: any) {
      setError(err.message || 'Project not found or you do not have access.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDependencyGraph = async (projectId: string) => {
    try {
      const graph = await api.tasks.getGraph(projectId);
      setDependencyGraph(graph);
    } catch (err: any) {
      console.error('Failed to load dependency graph:', err);
    }
  };

  const handleNodeClick = (taskId: string) => {
    // Could open task detail modal
    console.log('Clicked task:', taskId);
  };

  // Mobile sidebar toggle
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setShowSidebar(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!state.isAuthenticated) return <Navigate to="/login" replace />;

  if (isLoading) return (
    <div className="min-h-screen bg-brand-dark pt-16 flex items-center justify-center">
      <Sidebar visible={showSidebar} />
      <div className="flex flex-col items-center text-brand-muted space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-brand-accent" />
        <p className="text-sm">Loading project…</p>
      </div>
    </div>
  );

  if (error || !state.currentProject) return (
    <div className="min-h-screen bg-brand-dark pt-16">
      <Sidebar visible={showSidebar} />
      <main className={`${showSidebar ? 'md:ml-64' : ''} p-8 flex flex-col items-center justify-center h-[calc(100vh-4rem)]`}>
        <div className="glass-panel p-8 rounded-xl text-center max-w-md">
          <h2 className="text-xl font-bold text-white mb-2">Oops!</h2>
          <p className="text-brand-muted mb-6">{error || 'Project not found'}</p>
          <Link to="/dashboard"><Button icon={<ArrowLeft className="w-4 h-4" />}>Back to Dashboard</Button></Link>
        </div>
      </main>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-dark pt-16 flex flex-col overflow-hidden">
      <Sidebar visible={showSidebar} onToggle={() => setShowSidebar(!showSidebar)} />
      <main className={`${showSidebar ? 'md:ml-64' : ''} flex-grow flex flex-col h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300`}>
        {/* Top Bar */}
        <div className="border-b border-brand-border bg-brand-surface/60 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-4 flex-shrink-0 z-10">
          <div className="flex justify-between items-center gap-4">
            <div className="flex items-center space-x-3 min-w-0">
              {/* Mobile menu toggle */}
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="md:hidden text-brand-muted hover:text-white transition-colors flex-shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link to="/dashboard" className="text-brand-muted hover:text-white transition-colors flex-shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-bold text-white font-display truncate">{state.currentProject.name}</h1>
                  <span className="flex-shrink-0 bg-brand-accent/20 text-brand-highlight text-xs px-2 py-0.5 rounded-full border border-brand-accent/30">Active</span>
                </div>
                {state.currentProject.description && (
                  <p className="text-xs text-brand-muted truncate mt-0.5 max-w-lg">{state.currentProject.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2 flex-shrink-0">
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
          <div className="flex space-x-8 overflow-x-auto">
            {['tasks', 'dependencies', 'invitations'].map((tab) => {
              // Only show invitations tab if user is admin or owner
              if (tab === 'invitations' && userRole === 'member') {
                return null;
              }
              
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as TabType)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors whitespace-nowrap flex items-center gap-2 ${
                    activeTab === tab
                      ? 'border-brand-accent text-white'
                      : 'border-transparent text-brand-muted hover:text-white'
                  }`}
                >
                  {tab === 'tasks' && 'Tasks'}
                  {tab === 'dependencies' && (
                    <>
                      <GitBranch className="w-4 h-4" />
                      Dependencies
                    </>
                  )}
                  {tab === 'invitations' && (
                    <>
                      <Mail className="w-4 h-4" />
                      Invitations
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow flex overflow-hidden relative">
          <div className={`flex-grow p-4 sm:p-6 overflow-auto transition-all duration-300 ${showMembers ? 'mr-72' : ''}`}>
            {activeTab === 'tasks' && <TaskBoard />}
            {activeTab === 'dependencies' && dependencyGraph && (
              <div className="h-full">
                <DependencyGraph
                  nodes={dependencyGraph.nodes}
                  edges={dependencyGraph.edges}
                  onNodeClick={handleNodeClick}
                />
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
                  className="absolute top-3 right-3 p-1 rounded text-brand-muted hover:text-white hover:bg-brand-surface transition-colors">
                  <X className="w-4 h-4" />
                </button>
                <MemberList />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
