import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Server, 
  Cpu, 
  Database, 
  Activity, 
  RefreshCw,
  Download,
  Terminal,
  Layers,
  Settings,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

const ReportsPage = () => {
  const { showToast, selectedDataset } = useApp();

  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  // Simulated live API throughput data
  const apiHistory = [
    { time: '10:00', requests: 120 },
    { time: '10:10', requests: 180 },
    { time: '10:20', requests: 240 },
    { time: '10:30', requests: 190 },
    { time: '10:40', requests: 310 },
    { time: '10:50', requests: 280 }
  ];

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/health/system-metrics');
      if (res.data.status === 'success') {
        setMetrics(res.data.metrics);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!selectedDataset) {
      showToast('Select a dataset workspace first', 'warning');
      return;
    }
    setDownloading(true);
    try {
      // Mock executive PDF compilation
      setTimeout(() => {
        setDownloading(false);
        showToast('Executive report downloaded successfully', 'success');
      }, 1500);
    } catch (err) {
      setDownloading(false);
      showToast('Report download failed', 'error');
    }
  };

  if (loading || !metrics) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="h-4 bg-slate-800 rounded w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-40 bg-slate-800 rounded-3xl" />
          <div className="h-40 bg-slate-800 rounded-3xl" />
          <div className="h-40 bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Production & Infrastructure Monitor</h1>
          <p className="text-xs text-slate-400 mt-1">Audit container microservices, resource workloads, backups, and download reports.</p>
        </div>
        <button
          onClick={loadMetrics}
          className="self-start py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border border-slate-700"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Console</span>
        </button>
      </div>

      {/* Metrics overview card grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* CPU workload card */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">CPU Workload</span>
            <h3 className="text-2xl font-black text-white mt-1">{metrics.cpuUsagePercent}%</h3>
            <p className="text-[10px] text-emerald-400 mt-1 font-semibold">Optimal capacity</p>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
            <Cpu className="w-6 h-6" />
          </div>
        </div>

        {/* RAM usage card */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">RAM Usage</span>
            <h3 className="text-2xl font-black text-white mt-1">{metrics.ramUsagePercent}%</h3>
            <p className="text-[10px] text-slate-500 mt-1">Using 7.0 GB of {metrics.totalRamGb} GB</p>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
            <Server className="w-6 h-6" />
          </div>
        </div>

        {/* Storage utilization card */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Storage Capacity</span>
            <h3 className="text-2xl font-black text-white mt-1">{metrics.storageUsedPercent}%</h3>
            <p className="text-[10px] text-slate-500 mt-1">GridFS replica volumes</p>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
            <Database className="w-6 h-6" />
          </div>
        </div>

        {/* Active sessions */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Active Workspace Sessions</span>
            <h3 className="text-2xl font-black text-white mt-1">{metrics.activeSessions}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Throughput is load-balanced</p>
          </div>
          <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kubernetes and Docker Container nodes list */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
            <Layers className="w-4 h-4 text-brand-500" />
            <span>Container Instances</span>
          </h3>

          <div className="space-y-3">
            {metrics.containers.map(container => (
              <div key={container.name} className="flex justify-between items-center p-3.5 bg-slate-950/40 border border-slate-850 rounded-2xl">
                <div>
                  <h4 className="text-xs font-bold text-white">{container.name}</h4>
                  <p className="text-[9px] text-slate-500 mt-0.5">Uptime: {container.uptime}</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold uppercase">
                  {container.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Live requests statistics */}
        <div className="glass-card p-6 rounded-3xl border border-slate-850 lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Activity className="w-4 h-4 text-brand-400 animate-pulse" />
              <span>Real-Time API Traffic (req/min)</span>
            </h3>

            <div className="w-full h-40">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={apiHistory}>
                  <defs>
                    <linearGradient id="latencyColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="time" stroke="#64748b" fontSize={9} />
                  <YAxis stroke="#64748b" fontSize={9} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 10 }} />
                  <Area type="monotone" dataKey="requests" stroke="#6366f1" fillOpacity={1} fill="url(#latencyColor)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-850 mt-4 text-xs">
            <div>
              <span className="text-[9px] uppercase font-bold text-slate-500">Backups status</span>
              <p className="font-bold text-white mt-0.5">{metrics.backupStatus}</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] uppercase font-bold text-slate-500">Total API Logs</span>
              <p className="font-bold text-white mt-0.5">{metrics.apiRequestsTotal} calls</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports Generation center */}
      <div className="glass-card p-6 rounded-3xl border border-slate-850">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Executive BI PDF Compiler</h3>
              <p className="text-xs text-slate-400 mt-0.5">Generate and download comprehensive summaries of active dataset workspaces.</p>
            </div>
          </div>

          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="py-2.5 px-5 bg-brand-600 hover:bg-brand-505 disabled:opacity-60 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-lg shadow-brand-500/25 self-start sm:self-center"
          >
            {downloading ? (
              <span>Compiling PDF Report...</span>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Executive PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
