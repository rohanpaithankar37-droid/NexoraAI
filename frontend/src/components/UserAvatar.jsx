import React from 'react';

const UserAvatar = ({ name, profileImage, size = 'md' }) => {
  const getInitials = () => {
    if (!name) return 'AN';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl'
  };

  if (profileImage) {
    return (
      <img
        src={profileImage}
        alt={name || 'Avatar'}
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full object-cover border border-slate-200/50 dark:border-slate-800/50`}
      />
    );
  }

  return (
    <div className={`${sizeClasses[size] || sizeClasses.md} rounded-full bg-gradient-to-tr from-brand-500 to-purple-600 flex items-center justify-center text-white font-extrabold shadow-md border border-brand-500/25`}>
      {getInitials()}
    </div>
  );
};

export default UserAvatar;
