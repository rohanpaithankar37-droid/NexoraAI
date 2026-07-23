import React from 'react';
import { Sparkles } from 'lucide-react';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-brand-500/25 border-t-brand-500 rounded-full animate-spin" />
        <Sparkles className="w-6 h-6 text-brand-500 absolute animate-pulse" />
      </div>
      <p className="mt-4 text-xs font-semibold tracking-widest text-brand-600 dark:text-brand-400 uppercase animate-pulse">
        Initializing NexoraAI Workspace...
      </p>
    </div>
  );
};

export default LoadingScreen;
