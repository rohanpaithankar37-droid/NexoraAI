import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Layers, ShieldCheck, Database, ArrowRight, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const LandingPage = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-slate-100 to-indigo-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-brand-950/20 text-slate-900 dark:text-slate-50 flex flex-col justify-between">
      {/* Header bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md sticky top-0 z-50 bg-white/40 dark:bg-slate-950/40">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-500 to-brand-700 flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm tracking-widest uppercase">
            Nexora<span className="text-brand-500">AI</span>
          </span>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
          <Link
            to="/app"
            className="px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-lg transition shadow-md"
          >
            Launch app
          </Link>
        </div>
      </header>

      {/* Hero section */}
      <main className="container mx-auto px-6 py-20 flex-1 flex flex-col items-center justify-center text-center max-w-4xl space-y-8">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 text-xs font-semibold uppercase tracking-wider animate-pulse">
          <Sparkles className="w-3.5 h-3.5" />
          <span>NexoraAI Phase 1 Scaffolding</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          AI-Powered Business Intelligence <br />
          <span className="bg-gradient-to-r from-brand-600 to-purple-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-purple-300">
            & Predictive Analytics
          </span>
        </h1>

        <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
          Unlock business metrics, dynamic sales forecasting, and outlier tracking through a clean, unified workspace dashboard shell.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            to="/app"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 font-semibold text-white bg-brand-600 hover:bg-brand-500 rounded-xl transition shadow-lg shadow-brand-500/25 text-sm"
          >
            <span>Launch Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3 font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:hover:text-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl border border-slate-200/50 dark:border-slate-700/50 transition text-sm"
          >
            <span>View Documentation</span>
          </a>
        </div>

        {/* Feature grids */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 w-full text-left">
          <div className="glass-card p-6 rounded-2xl border flex flex-col justify-between space-y-4">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Full Stack Scaffold</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Vite React client, Node.js Express API Server, and Python FastAPI analytical engine modules configured.</p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border flex flex-col justify-between space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Mongoose Schemas</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Integrated dataset history tracking, preprocessed analytics caching, and model registries configurations.</p>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl border flex flex-col justify-between space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Docker Orchestrated</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">Runs entire workspace stack concurrently in separated network containers with single-command instructions.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200/50 dark:border-slate-800/50 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} NexoraAI. Business Intelligence & Predictive Analytics Platform.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
