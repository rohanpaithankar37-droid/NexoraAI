import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 flex flex-col items-center justify-center text-center p-6 space-y-6">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 mx-auto animate-bounce">
        <AlertCircle className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">404 - Workspace Not Found</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          The analytics dashboard or configuration resource path you are looking for does not exist in Phase 1.
        </p>
      </div>

      <Link
        to="/"
        className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 px-5 py-2.5 rounded-xl transition shadow-md"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
};

export default NotFoundPage;
