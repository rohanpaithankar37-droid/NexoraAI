import React from 'react';

const RoleBadge = ({ role }) => {
  const getBadgeStyles = () => {
    switch (role) {
      case 'Admin':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Manager':
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'Business Analyst':
      default:
        return 'bg-brand-500/10 text-brand-500 border-brand-500/20';
    }
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${getBadgeStyles()}`}>
      {role || 'Guest Analyst'}
    </span>
  );
};

export default RoleBadge;
