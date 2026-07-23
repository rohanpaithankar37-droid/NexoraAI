import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Database, 
  BarChart3, 
  BrainCircuit, 
  Bot, 
  FileText, 
  History, 
  Layers, 
  Settings, 
  User, 
  LogOut,
  Sparkles,
  X
} from 'lucide-react';

const Sidebar = ({ collapsed, mobileOpen, closeMobile }) => {
  const { logout } = useApp();
  const navigate = useNavigate();

  const links = [
    { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/app/datasets', label: 'Datasets', icon: Database },
    { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/app/predictions', label: 'Tasks & Workflow', icon: BrainCircuit },
    { to: '/app/assistant', label: 'AI Assistant', icon: Bot },
    { to: '/app/agents', label: 'AI Agent Hub', icon: Sparkles },
    { to: '/app/reports', label: 'Reports', icon: FileText },
    { to: '/app/history', label: 'History', icon: History },
    { to: '/app/models', label: 'Models', icon: Layers },
    { to: '/app/profile', label: 'Profile', icon: User },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    if (closeMobile) closeMobile();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-4">
      <div className="space-y-4">
        {/* Mobile close button header */}
        <div className="md:hidden flex items-center justify-between px-4 pb-2 border-b border-slate-200/50 dark:border-slate-800/50">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">NexoraAI Workspace</span>
          <button onClick={closeMobile} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Links */}
        <nav className="space-y-1 px-3">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-600/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-850'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {(!collapsed || mobileOpen) && <span>{link.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="px-3 border-t border-slate-200/50 dark:border-slate-800/50 pt-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || mobileOpen) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={`glass-panel border-r min-h-[calc(100vh-73px)] hidden md:block shrink-0 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Backdrop Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeMobile}
          />
          <div className="relative w-64 max-w-xs bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 h-full z-50 animate-slide-in-right">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
