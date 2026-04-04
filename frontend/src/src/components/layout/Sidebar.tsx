// React default import not required
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard } from 'lucide-react';
import { useStore } from '../../store/useStore';

interface SidebarProps {
  visible?: boolean;
  onToggle?: () => void;
}

export function Sidebar({ visible = true, onToggle }: SidebarProps) {
  const { state } = useStore();
  const navItems = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    to: '/dashboard',
    exact: true
  }];

  const isToggleMode = typeof onToggle === 'function';

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isToggleMode && visible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onToggle}
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{ x: isToggleMode ? (visible ? 0 : -256) : 0 }}
        transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
        className={`w-64 bg-brand-surface border-r border-brand-border h-[calc(100vh-4rem)] fixed left-0 top-16 overflow-y-auto z-40 ${
          isToggleMode ? 'block' : 'hidden md:block'
        }`}
      >
        <div className="p-4">
          <div className="space-y-1 mb-8">
            {navItems.map((item) =>
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `
                  flex items-center space-x-3 px-3 py-2 rounded-md transition-colors text-sm font-medium
                  ${isActive ? 'bg-brand-accent/10 text-brand-highlight border border-brand-accent/20' : 'text-brand-muted hover:text-brand-text hover:bg-brand-dark/50'}
                `}>
              
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            )}
          </div>

          <div className="mb-4 flex items-center justify-between px-3">
            <h3 className="text-xs font-semibold text-brand-muted uppercase tracking-wider">
              Your Projects
            </h3>
          </div>

          <div className="space-y-1">
            {state.projects.map((project) =>
            <NavLink
              key={project.id}
              to={`/projects/${project.id}`}
              className={({ isActive }) => `
                  flex items-center space-x-3 px-3 py-2 rounded-md transition-colors text-sm
                  ${isActive ? 'bg-brand-accent/10 text-brand-highlight border border-brand-accent/20' : 'text-brand-muted hover:text-brand-text hover:bg-brand-dark/50'}
                `}>
              
                <div className="w-2 h-2 rounded-full bg-brand-secondary" />
                <span className="truncate">{project.name}</span>
              </NavLink>
            )}
            {state.projects.length === 0 &&
            <div className="px-3 py-2 text-sm text-brand-muted/50 italic">
                No projects yet
              </div>
            }
          </div>
        </div>
      </motion.div>
    </>
  );
}