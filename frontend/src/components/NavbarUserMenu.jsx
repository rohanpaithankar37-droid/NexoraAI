import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../store/authSlice';
import UserAvatar from './UserAvatar';
import RoleBadge from './RoleBadge';
import { LogOut, User, Settings, Shield } from 'lucide-react';

const NavbarUserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setIsOpen(false);
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition focus:outline-none"
        aria-label="User menu"
      >
        <UserAvatar name={user.name} profileImage={user.profileImage} size="sm" />
        <span className="hidden md:block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {user.name}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 glass-card rounded-2xl shadow-xl border p-2 z-50 animate-fade-in-down">
          {/* User Details */}
          <div className="px-4 py-3 border-b border-slate-200/50 dark:border-slate-800/50 space-y-1.5">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            <div className="pt-1">
              <RoleBadge role={user.role} />
            </div>
          </div>

          {/* Links */}
          <div className="py-2 space-y-1">
            <Link
              to="/app/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <User className="w-4 h-4 text-brand-500" />
              <span>My Profile</span>
            </Link>
            <Link
              to="/app/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Settings className="w-4 h-4 text-brand-500" />
              <span>Account Settings</span>
            </Link>
          </div>

          {/* Logout */}
          <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-2 pb-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavbarUserMenu;
