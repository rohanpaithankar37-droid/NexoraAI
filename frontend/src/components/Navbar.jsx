import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Sun, 
  Moon, 
  Sparkles, 
  Bell, 
  Search, 
  Menu, 
  LogOut, 
  User, 
  Settings, 
  HelpCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import UserAvatar from './UserAvatar';

const Navbar = ({ toggleSidebar, toggleMobileSidebar }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useApp();
  const navigate = useNavigate();
  
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/dashboard/notifications');
      if (res.data.status === 'success') {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/dashboard/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => (n._id === id || n.id === id) ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Error reading notification:', err);
    }
  };

  const markAllRead = async () => {
    try {
      const unreads = notifications.filter(n => !n.isRead);
      await Promise.all(unreads.map(n => api.put(`/dashboard/notifications/${n._id || n.id}/read`)));
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <nav className="glass-panel sticky top-0 z-50 w-full border-b px-4 md:px-6 py-3 flex items-center justify-between">
      {/* Brand & Left controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={toggleMobileSidebar}
          className="p-1.5 rounded-lg md:hidden hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-400"
          aria-label="Toggle mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hidden md:block hover:bg-slate-100 dark:hover:bg-slate-800 transition text-slate-600 dark:text-slate-400"
          aria-label="Toggle sidebar collapse"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-base tracking-wider hidden sm:block bg-gradient-to-r from-brand-600 to-purple-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-purple-300">
            NexoraAI
          </span>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="hidden md:flex items-center relative max-w-xs w-full mx-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3" />
        <input
          type="text"
          placeholder="Search workspace..."
          className="w-full pl-9 pr-4 py-1.5 bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-brand-500 dark:focus:border-brand-400 transition"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 transition text-slate-600 dark:text-slate-400"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Panel Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 transition relative text-slate-600 dark:text-slate-400"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-900" />
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2.5 w-80 glass-card rounded-2xl shadow-xl border p-2 z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200/50 dark:border-slate-800/50">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllRead}
                    className="text-[10px] font-semibold text-brand-500 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto py-1.5 space-y-1">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div 
                      key={n._id || n.id} 
                      onClick={() => handleMarkAsRead(n._id || n.id)}
                      className={`flex items-start space-x-2.5 p-2 rounded-xl transition cursor-pointer hover:bg-slate-800/30 ${
                        n.isRead ? 'opacity-60' : 'bg-brand-500/5 dark:bg-brand-400/5'
                      }`}
                    >
                      {n.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight truncate">
                          {n.title}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{n.message}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center py-4 text-[10px] text-slate-500">No new alerts.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition focus:outline-none"
          >
            <UserAvatar name={user?.name} size="sm" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2.5 w-56 glass-card rounded-2xl shadow-xl border p-2 z-50">
              <div className="px-3 py-2 border-b border-slate-200/50 dark:border-slate-800/50">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user?.name || 'Guest User'}</p>
                <p className="text-[9px] text-slate-500 truncate">{user?.email || 'guest@nexora.ai'}</p>
              </div>
              <div className="py-1.5 space-y-0.5">
                <Link
                  to="/app/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <User className="w-4 h-4 text-brand-500" />
                  <span>Profile</span>
                </Link>
                <Link
                  to="/app/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <Settings className="w-4 h-4 text-brand-500" />
                  <span>Account Settings</span>
                </Link>
                <a
                  href="https://help.nexora.ai"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <HelpCircle className="w-4 h-4 text-brand-500" />
                  <span>Help Center</span>
                </a>
              </div>
              <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-1.5 mt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
