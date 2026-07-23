import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Layers, 
  Plus, 
  Trash2, 
  Cpu, 
  Activity, 
  User, 
  Calendar,
  AlertCircle,
  Play,
  Settings,
  RefreshCw,
  FolderOpen
} from 'lucide-react';

const PredictionsPage = () => {
  const { showToast } = useApp();

  const [tasks, setTasks] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);

  // Task creation states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskStatus, setTaskStatus] = useState('Todo');

  // Automation rule states
  const [triggerEvent, setTriggerEvent] = useState('DATASET_UPLOADED');
  const [actionEvent, setActionEvent] = useState('PREPROCESS_DATA');

  useEffect(() => {
    loadTasksAndRules();
  }, []);

  const loadTasksAndRules = async () => {
    try {
      setLoading(true);
      const [tasksRes, rulesRes] = await Promise.all([
        api.get('/collaboration/tasks'),
        api.get('/collaboration/workflows')
      ]);

      if (tasksRes.data.status === 'success') {
        setTasks(tasksRes.data.tasks);
      }
      if (rulesRes.data.status === 'success') {
        setRules(rulesRes.data.rules);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle) return;
    try {
      const res = await api.post('/collaboration/tasks', {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        status: taskStatus
      });
      if (res.data.status === 'success') {
        showToast('Task created successfully', 'success');
        setTaskTitle('');
        setTaskDesc('');
        loadTasksAndRules();
      }
    } catch (err) {
      showToast('Failed to create task', 'error');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/collaboration/tasks/${id}`, { status: newStatus });
      showToast(`Task status updated to ${newStatus}`, 'success');
      loadTasksAndRules();
    } catch (err) {
      showToast('Failed to update task', 'error');
    }
  };

  const handleCreateRule = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/collaboration/workflows', {
        triggerEvent,
        actionEvent
      });
      if (res.data.status === 'success') {
        showToast('Automation rule activated', 'success');
        loadTasksAndRules();
      }
    } catch (err) {
      showToast('Failed to create automation rule', 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="h-4 bg-slate-800 rounded w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-80 bg-slate-800 rounded-3xl" />
          <div className="h-80 bg-slate-800 rounded-3xl" />
          <div className="h-80 bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  // Filter tasks by columns
  const todoTasks = tasks.filter(t => t.status === 'Todo');
  const inProgressTasks = tasks.filter(t => t.status === 'InProgress');
  const doneTasks = tasks.filter(t => t.status === 'Done');

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Workflow Automation & Tasks</h1>
        <p className="text-xs text-slate-400 mt-1">
          Coordinate analytic tasks, assign responsibilities, and build event-driven automation rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Creator form */}
        <div className="glass-card p-6 rounded-3xl border flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Plus className="w-4 h-4 text-brand-500" />
              <span>Create Analytic Task</span>
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Task Title</label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Inspect Q2 missing values"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Description</label>
                <textarea
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Details and parameters..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-400">Initial Status</label>
                  <select
                    value={taskStatus}
                    onChange={(e) => setTaskStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="Todo">Todo</option>
                    <option value="InProgress">In Progress</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-505 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-lg shadow-brand-500/25 mt-4"
              >
                <Plus className="w-4 h-4" />
                <span>Add Task Card</span>
              </button>
            </form>
          </div>
        </div>

        {/* Workflow Automation Rules Builder */}
        <div className="glass-card p-6 rounded-3xl border lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Cpu className="w-4 h-4 text-brand-400 animate-pulse" />
              <span>Event-Driven Workflow Automation</span>
            </h3>

            <form onSubmit={handleCreateRule} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">When Event Triggers</label>
                <select
                  value={triggerEvent}
                  onChange={(e) => setTriggerEvent(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none"
                >
                  <option value="DATASET_UPLOADED">When dataset is uploaded</option>
                  <option value="MODEL_TRAINED">When model training finishes</option>
                  <option value="ANOMALY_DETECTED">When outlier anomaly detected</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Then Execute Action</label>
                <select
                  value={actionEvent}
                  onChange={(e) => setActionEvent(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none"
                >
                  <option value="PREPROCESS_DATA">Automatically start preprocessing</option>
                  <option value="GENERATE_REPORT">Instantly generate executive report</option>
                  <option value="EMAIL_ADMIN">Notify workspace administrators</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
                >
                  <Play className="w-4 h-4" />
                  <span>Activate Rule</span>
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 border-t border-slate-850 pt-4">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Active Automation Rules</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 text-xs">
              {rules.map(rule => (
                <div key={rule._id || rule.id} className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-brand-400 uppercase">{rule.triggerEvent}</span>
                    <p className="font-semibold text-white mt-0.5">➔ {rule.actionEvent}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase">Active</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board tasks tracking grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* TODO Column */}
        <div className="glass-card p-5 rounded-3xl border border-slate-850 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>To Do</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">{todoTasks.length}</span>
          </div>
          <div className="space-y-3 min-h-[250px]">
            {todoTasks.map(t => (
              <div key={t._id || t.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl space-y-3 hover:border-slate-800 transition">
                <div>
                  <h4 className="text-xs font-bold text-white">{t.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">{t.description}</p>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${t.priority === 'High' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-slate-850 text-slate-400'}`}>{t.priority}</span>
                  <button onClick={() => handleUpdateStatus(t._id || t.id, 'InProgress')} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-bold transition">Start</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* IN PROGRESS Column */}
        <div className="glass-card p-5 rounded-3xl border border-slate-850 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>In Progress</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">{inProgressTasks.length}</span>
          </div>
          <div className="space-y-3 min-h-[250px]">
            {inProgressTasks.map(t => (
              <div key={t._id || t.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl space-y-3 hover:border-slate-800 transition">
                <div>
                  <h4 className="text-xs font-bold text-white">{t.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">{t.description}</p>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase bg-slate-850 text-slate-400`}>{t.priority}</span>
                  <button onClick={() => handleUpdateStatus(t._id || t.id, 'Done')} className="px-2 py-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 rounded text-[9px] font-bold transition">Complete</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DONE Column */}
        <div className="glass-card p-5 rounded-3xl border border-slate-850 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Done</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">{doneTasks.length}</span>
          </div>
          <div className="space-y-3 min-h-[250px]">
            {doneTasks.map(t => (
              <div key={t._id || t.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl space-y-3 opacity-60 hover:opacity-100 transition">
                <div>
                  <h4 className="text-xs font-bold text-white line-through">{t.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-1">{t.description}</p>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="px-2 py-0.5 rounded text-[8px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Completed</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionsPage;
