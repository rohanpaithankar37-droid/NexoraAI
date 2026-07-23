import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import StatCard from '../components/StatCard';
import RevenueTrendAreaChart from '../charts/RevenueTrendAreaChart';
import DistributionPieChart from '../charts/DistributionPieChart';
import MonthlyGrowthChart from '../charts/MonthlyGrowthChart';
import PredictionAccuracyChart from '../charts/PredictionAccuracyChart';
import TopProductsChart from '../charts/TopProductsChart';
import { formatDate } from '../utils/formatters';
import { 
  Database, 
  BrainCircuit, 
  Target, 
  Users, 
  FileText, 
  Zap, 
  Lightbulb, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  LayoutDashboard,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

const DashboardPage = () => {
  const { showToast } = useApp();

  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('general'); // general | executive
  const [kpis, setKpis] = useState(null);
  const [datasetSummary, setDatasetSummary] = useState(null);
  const [charts, setCharts] = useState(null);
  const [insights, setInsights] = useState(null);
  const [logs, setLogs] = useState([]);

  // Executive metrics state
  const [execMetrics, setExecMetrics] = useState(null);

  const ceoRevenueHistory = [
    { name: 'Jan', revenue: 24000 },
    { name: 'Feb', revenue: 45000 },
    { name: 'Mar', revenue: 82050 },
    { name: 'Apr', revenue: 112000 },
    { name: 'May', revenue: 142400 }
  ];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [sumRes, chartsRes, insightsRes, logsRes, execRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/charts'),
        api.get('/dashboard/insights'),
        api.get('/dashboard/activity-logs'),
        api.get('/enterprise/executive-dashboard')
      ]);

      if (sumRes.data.status === 'success') {
        setKpis(sumRes.data.kpis);
        setDatasetSummary(sumRes.data.datasetSummary);
      }
      if (chartsRes.data.status === 'success') {
        setCharts(chartsRes.data.charts);
      }
      if (insightsRes.data.status === 'success') {
        setInsights(insightsRes.data.insight);
      }
      if (logsRes.data.status === 'success') {
        setLogs(logsRes.data.logs);
      }
      if (execRes.data.status === 'success') {
        setExecMetrics(execRes.data.metrics);
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
      showToast('Failed to retrieve dashboard summaries', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-pulse">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 bg-slate-800 rounded w-64" />
            <div className="h-4 bg-slate-800 rounded w-96" />
          </div>
          <div className="w-10 h-10 rounded-full border-4 border-brand-500/25 border-t-brand-500 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header bar welcome banner */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl border border-brand-500/20 bg-gradient-to-r from-brand-900/30 via-slate-905 to-slate-950 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">AI Executive BI Workspace</h1>
          <p className="text-xs text-slate-400 mt-1">Real-time analytics, automated data cleansing quality audits, and AI visual projections.</p>
        </div>
        
        {/* Toggle General vs CEO Dashboard View */}
        <div className="flex space-x-2 border border-slate-800 bg-slate-950/40 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('general')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
              viewMode === 'general' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            General View
          </button>
          <button
            onClick={() => setViewMode('executive')}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${
              viewMode === 'executive' ? 'bg-brand-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Executive CEO View
          </button>
        </div>
      </div>

      {/* RENDER EXECUTIVE CEO PERSPECTIVE */}
      {viewMode === 'executive' && execMetrics && (
        <div className="space-y-8 animate-fade-in">
          {/* CEO KPI Deck */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard title="Total ARR Revenue" value={`$${execMetrics.totalRevenueUsd.toLocaleString()}`} change={`+${execMetrics.monthlyGrowthPercent}%`} trend="up" icon={DollarSign} color="indigo" />
            <StatCard title="Active Organizations" value={execMetrics.activeOrganizations} change="Stable" trend="up" icon={LayoutDashboard} color="purple" />
            <StatCard title="Active Workspace Users" value={execMetrics.activeUsers} change="+8.2%" trend="up" icon={Users} color="emerald" />
            <StatCard title="Overall AI Accuracy" value={`${execMetrics.averageModelAccuracyPercent}%`} change="Optimal" trend="up" icon={Target} color="rose" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CEO ARR Growth Line Area Chart */}
            <div className="glass-card p-6 rounded-3xl border border-slate-850 lg:col-span-2 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Executive ARR Growth Trends</h3>
                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Consolidated MRR and corporate expansion</p>
              </div>

              <div className="h-64 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ceoRevenueHistory}>
                    <defs>
                      <linearGradient id="ceoColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                    <YAxis stroke="#64748b" fontSize={9} />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 10 }} />
                    <Area type="monotone" dataKey="revenue" stroke="#6366f1" fillOpacity={1} fill="url(#ceoColor)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* CEO Compliance and Infrastructure Cost details */}
            <div className="glass-card p-6 rounded-3xl border border-slate-850 space-y-6">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Executive Governance Profile</span>
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                  <span className="text-slate-400">Security Score</span>
                  <span className="font-extrabold text-white">{execMetrics.securityScorePercent}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                  <span className="text-slate-400">Total Infrastructure Cost</span>
                  <span className="font-extrabold text-white">${execMetrics.infrastructureCostUsd.toLocaleString()} / mo</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                  <span className="text-slate-400">AI Queries Processed</span>
                  <span className="font-extrabold text-white">{execMetrics.aiRequestsProcessed?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER GENERAL perspective */}
      {viewMode === 'general' && (
        <div className="space-y-8 animate-fade-in">
          {kpis && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
              <StatCard title="Total Datasets" value={kpis.totalDatasets} change="+12%" trend="up" icon={Database} color="indigo" />
              <StatCard title="Total Predictions" value={kpis.totalPredictions} change="+18%" trend="up" icon={BrainCircuit} color="purple" />
              <StatCard title="AI Accuracy" value={`${kpis.aiAccuracy}%`} change="+1.2%" trend="up" icon={Target} color="emerald" />
              <StatCard title="Active Users" value={kpis.activeUsers} change="Stable" trend="up" icon={Users} color="indigo" />
              <StatCard title="Reports Generated" value={kpis.reportsGenerated} change="+8%" trend="up" icon={FileText} color="amber" />
              <StatCard title="Today's Activity" value={kpis.todayActivityCount} change="Active" trend="up" icon={Zap} color="rose" />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {datasetSummary && (
              <div className="glass-card p-6 rounded-3xl border border-slate-850 space-y-6">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
                  <Database className="w-4 h-4 text-brand-500" />
                  <span>Workspace Data Summary</span>
                </h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                    <span className="text-slate-400">Total Rows</span>
                    <p className="text-base font-bold text-white mt-1">{datasetSummary.totalRows?.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                    <span className="text-slate-400">Total Columns</span>
                    <p className="text-base font-bold text-white mt-1">{datasetSummary.totalColumns}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                    <span className="text-slate-400">Missing Values</span>
                    <p className="text-base font-bold text-rose-400 mt-1">{datasetSummary.missingValues}</p>
                  </div>
                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
                    <span className="text-slate-400">Duplicate Records</span>
                    <p className="text-base font-bold text-amber-400 mt-1">{datasetSummary.duplicateRecords}</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-slate-850 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Data Quality Score</span>
                  <span className="font-extrabold text-emerald-400 text-sm bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">{datasetSummary.dataQualityPercentage}%</span>
                </div>
              </div>
            )}

            {insights && (
              <div className="lg:col-span-2 glass-card p-6 rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-950/10 via-slate-900 to-slate-950 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3 mb-4">
                    <Lightbulb className="w-4 h-4 text-brand-400 animate-pulse" />
                    <span>AI Core Business Insights</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-xs">
                    <div>
                      <span className="text-slate-400">Highest Growth Sector</span>
                      <p className="font-extrabold text-white mt-1 text-sm">{insights.highestGrowthCategory}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Prediction Confidence</span>
                      <p className="font-extrabold text-emerald-400 mt-1 text-sm">{insights.predictionConfidence}%</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-850 mb-4">{insights.trendSummary}</p>
                  {insights.riskAlerts?.length > 0 && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs space-y-1">
                      {insights.riskAlerts.map((alert, i) => (
                        <div key={i} className="flex items-center space-x-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{alert}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {insights.recommendedActions?.length > 0 && (
                  <div className="pt-4 border-t border-slate-850 flex flex-wrap gap-2 text-[10px] text-slate-400">
                    {insights.recommendedActions.map((act, i) => (
                      <span key={i} className="bg-slate-850 px-2 py-0.5 rounded border border-slate-800">{act}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {charts && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 glass-card p-6 rounded-3xl border flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Revenue Trend Over Time</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Area chart showing daily sales projections</p>
                </div>
                <div className="h-72 mt-4"><RevenueTrendAreaChart /></div>
              </div>
              <div className="glass-card p-6 rounded-3xl border flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Category Sales Distribution</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">Pie distribution across product types</p>
                </div>
                <div className="h-72 mt-4"><DistributionPieChart /></div>
              </div>
            </div>
          )}

          {logs.length > 0 && (
            <div className="glass-card p-6 rounded-3xl border">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
                <Clock className="w-4.5 h-4.5 text-indigo-400" />
                <span>Workspace Activity Logs</span>
              </h3>
              <div className="relative border-l border-slate-800 ml-4 pl-6 space-y-6">
                {logs.map((log, i) => (
                  <div key={i} className="relative">
                    <span className="absolute -left-[31px] top-0.5 w-4 h-4 rounded-full bg-slate-900 border-2 border-brand-500 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                    </span>
                    <div className="space-y-0.5 text-xs">
                      <span className="text-[10px] font-extrabold text-brand-400 uppercase tracking-wider">{log.event}</span>
                      <p className="font-bold text-white">{log.details}</p>
                      <p className="text-[9px] text-slate-500">{formatDate(log.createdAt || log.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
