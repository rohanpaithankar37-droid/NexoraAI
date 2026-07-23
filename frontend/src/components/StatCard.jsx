import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, change, icon: Icon, trend = "up", color = "indigo" }) => {
  const colorMap = {
    indigo: "from-indigo-500/20 to-indigo-600/5 text-indigo-400 border-indigo-500/30",
    purple: "from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/30",
    emerald: "from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/30",
    amber: "from-amber-500/20 to-amber-600/5 text-amber-400 border-amber-500/30",
    rose: "from-rose-500/20 to-rose-600/5 text-rose-400 border-rose-500/30"
  };

  return (
    <motion.div 
      whileHover={{ y: -3 }}
      className={`glass-card p-5 rounded-2xl border bg-gradient-to-br ${colorMap[color] || colorMap.indigo}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{title}</span>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/50">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <h3 className="text-2xl font-bold tracking-tight text-white">{value}</h3>
        {change && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            trend === 'up' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {change}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;
