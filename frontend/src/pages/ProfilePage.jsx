import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCredentials } from '../store/authSlice';
import api from '../services/api';
import UserAvatar from '../components/UserAvatar';
import RoleBadge from '../components/RoleBadge';
import { User, Mail, Save, Loader2, Calendar, Clock } from 'lucide-react';
import { formatDate } from '../utils/formatters';

const ProfilePage = () => {
  const { user, accessToken, refreshToken } = useSelector((state) => state.auth);
  const [name, setName] = useState(user?.name || '');
  const [profileImage, setProfileImage] = useState(user?.profileImage || '');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  
  const dispatch = useDispatch();

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setMsg({ text: '', type: '' });
    setLoading(true);

    try {
      const response = await api.put('/auth/profile', { name, profileImage });
      if (response.data.status === 'success') {
        const updatedUser = response.data.user;
        dispatch(setCredentials({ 
          accessToken, 
          refreshToken, 
          user: updatedUser 
        }));
        setMsg({ text: 'Profile updated successfully', type: 'success' });
      }
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to update profile', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const userActivities = [
    { id: 1, action: 'Ingested spreadsheet file sales_q2.csv', time: '10 mins ago' },
    { id: 2, action: 'Generated predictive sales forecast model', time: '2 hrs ago' },
    { id: 3, action: 'Saved new dark-mode preferences settings', time: '1 day ago' },
    { id: 4, action: 'Updated security account password credentials', time: '2 days ago' },
  ];

  if (!user) return null;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Profile Workspace</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review your analyst credentials, select user avatars, and check joined dates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Summary profile card */}
        <div className="glass-card p-6 rounded-3xl border text-center flex flex-col items-center justify-center space-y-4">
          <UserAvatar name={user.name} profileImage={user.profileImage} size="xl" />
          <div className="space-y-1">
            <h3 className="font-bold text-white text-base">{user.name}</h3>
            <p className="text-[10px] text-slate-400">{user.email}</p>
          </div>
          <div className="pt-2">
            <RoleBadge role={user.role} />
          </div>

          <div className="w-full pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col items-center space-y-2 text-[10px] text-slate-400">
            <div className="flex items-center space-x-1.5">
              <Calendar className="w-4 h-4 text-brand-500" />
              <span>Joined: {formatDate(user.createdAt || new Date())}</span>
            </div>
          </div>
        </div>

        {/* Right: Update and Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Edit form */}
          <div className="glass-card p-6 rounded-3xl border">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Edit Profile Metadata</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-2.5 pl-10 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 text-xs focus:outline-none focus:border-brand-500 transition-colors"
                    required
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">
                  Registered Email (Static)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-2.5 pl-10 rounded-xl bg-slate-200 dark:bg-slate-850/80 border border-slate-300 dark:border-slate-850 text-xs text-slate-500 cursor-not-allowed"
                  />
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">
                  Profile Image URL
                </label>
                <input
                  type="text"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-700/50 text-xs focus:outline-none focus:border-brand-500 transition-colors"
                />
              </div>

              {msg.text && (
                <div className={`p-3 border rounded-xl text-[11px] font-semibold text-center ${
                  msg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                }`}>
                  {msg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center space-x-2 transition shadow-lg shadow-brand-500/25 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* User activity timeline */}
          <div className="glass-card p-6 rounded-3xl border">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Analyst History Timeline</span>
            </h3>
            
            <div className="space-y-4 text-xs">
              {userActivities.map((act) => (
                <div key={act.id} className="flex justify-between items-start border-b border-slate-850 pb-2.5">
                  <p className="text-slate-300">{act.action}</p>
                  <span className="text-[9px] text-slate-500 whitespace-nowrap ml-4">{act.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
