import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api, { analyticsAPI } from '../services/api';
import RevenueTrendAreaChart from '../charts/RevenueTrendAreaChart';
import DistributionPieChart from '../charts/DistributionPieChart';
import MonthlyGrowthChart from '../charts/MonthlyGrowthChart';
import PredictionAccuracyChart from '../charts/PredictionAccuracyChart';
import TopProductsChart from '../charts/TopProductsChart';
import {
  BarChart3,
  Sparkles,
  Table as TableIcon,
  TrendingUp,
  Lightbulb,
  Grid,
  Info,
  CheckSquare,
  AlertTriangle,
  Download,
  ShieldCheck,
  RefreshCw,
  Gauge,
  Percent,
  ListPlus,
  Database
} from 'lucide-react';

const AnalyticsPage = () => {
  const { selectedDataset, showToast } = useApp();
  
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  
  // Pearson vs Spearman selector
  const [corrType, setCorrType] = useState('pearson');

  useEffect(() => {
    if (selectedDataset) {
      const id = selectedDataset._id || selectedDataset.id;
      if (selectedDataset.analysisCompleted) {
        loadAnalytics(id);
      } else {
        autoRunAnalytics(id);
      }
    }
  }, [selectedDataset]);

  const loadAnalytics = async (datasetId) => {
    try {
      setLoading(true);
      const res = await api.get(`/analytics/${datasetId}`);
      if (res.data.status === 'success') {
        setAnalyticsData(res.data.analytics);
      }
    } catch (err) {
      console.error(err);
      // If not found in DB, run it automatically
      autoRunAnalytics(datasetId);
    } finally {
      setLoading(false);
    }
  };

  const autoRunAnalytics = async (datasetId) => {
    try {
      setRunning(true);
      showToast('Running AI data processing & EDA engine...', 'info');
      const res = await api.post('/analytics/run', { datasetId });
      if (res.data.status === 'success') {
        setAnalyticsData(res.data.analytics);
        showToast('AI analysis complete', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to execute analytics', 'error');
    } finally {
      setRunning(false);
    }
  };

  const downloadJSON = () => {
    if (!analyticsData) return;
    const name = selectedDataset?.datasetName || 'dataset';
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analyticsData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${name.toLowerCase().replace(/\s+/g, '_')}_analytics_report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Analytics JSON downloaded', 'success');
  };

  if (loading || running) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="space-y-2 animate-pulse">
            <div className="h-8 bg-slate-800 rounded w-64" />
            <div className="h-4 bg-slate-800 rounded w-96" />
          </div>
          <div className="w-10 h-10 rounded-full border-4 border-brand-500/25 border-t-brand-500 animate-spin" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          <div className="h-48 bg-slate-800 rounded-3xl" />
          <div className="h-48 bg-slate-800 rounded-3xl" />
        </div>

        <div className="h-80 bg-slate-800 rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (!selectedDataset) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-800 rounded-3xl max-w-xl mx-auto space-y-4">
        <Database className="w-12 h-12 text-slate-500" />
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">No Active Dataset Workspace</h3>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            Please load or ingest a business dataset inside the history registry to start AI analytics.
          </p>
        </div>
      </div>
    );
  }

  const eda = analyticsData || {};
  const stats = eda.stats || {};
  const correlation = eda.correlation || {};
  const quality = eda.qualityReport || {};
  const insights = eda.businessInsights?.insights || [];
  const outliers = eda.businessInsights?.outliers || {};
  const recommendations = eda.recommendations || [];
  const chartRecommendations = eda.chartRecommendations || [];
  const execSummary = eda.executiveSummary || {};

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-850 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold text-white">AI Data Processing & Analytics Engine</h1>
          <p className="text-xs text-slate-400 mt-1">
            Active Workspace: <span className="text-brand-500 font-semibold">{selectedDataset.datasetName}</span>
          </p>
        </div>

        {analyticsData && (
          <button
            onClick={downloadJSON}
            className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-xl border border-slate-700 transition"
          >
            <Download className="w-4 h-4 text-brand-500" />
            <span>Export Report JSON</span>
          </button>
        )}
      </div>

      {/* Data Quality Report Card indicators */}
      {quality.overall && (
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Gauge className="w-4 h-4 text-brand-500" />
            <span>Automated Data Quality Audit</span>
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
            {/* Overall Score */}
            <div className="glass-card p-5 rounded-2xl border border-brand-500/25 bg-brand-950/10 text-center flex flex-col items-center justify-center">
              <span className="text-[10px] font-extrabold text-brand-400 uppercase tracking-wider">Overall Score</span>
              <p className="text-2xl font-black text-white mt-1">{quality.overall}%</p>
            </div>
            
            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Completeness</span>
              <p className="text-lg font-extrabold text-white mt-1">{quality.completeness}%</p>
              <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-brand-500 h-full" style={{ width: `${quality.completeness}%` }} />
              </div>
            </div>

            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Uniqueness</span>
              <p className="text-lg font-extrabold text-white mt-1">{quality.uniqueness}%</p>
              <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-brand-500 h-full" style={{ width: `${quality.uniqueness}%` }} />
              </div>
            </div>

            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Validity</span>
              <p className="text-lg font-extrabold text-white mt-1">{quality.validity}%</p>
              <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-brand-500 h-full" style={{ width: `${quality.validity}%` }} />
              </div>
            </div>

            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Consistency</span>
              <p className="text-lg font-extrabold text-white mt-1">{quality.consistency}%</p>
              <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
                <div className="bg-brand-500 h-full" style={{ width: `${quality.consistency}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Executive Summary & Business Recommendations */}
      {analyticsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-6 rounded-3xl border border-brand-500/25 bg-gradient-to-br from-brand-950/10 via-slate-900 to-slate-950">
            <div className="flex items-center space-x-2.5 mb-4">
              <Sparkles className="w-5 h-5 text-brand-400 animate-pulse" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">AI Executive Business Summary</h2>
            </div>
            
            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <p>Dataset size parsed successfully: <b>{execSummary.total_sales_volume}</b> records aggregated.</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <p>Highest performing dimension metric: <b>{execSummary.top_performing_dimension}</b>.</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <p>Average calculated transaction rate: <b>${execSummary.average_revenue_rate?.toLocaleString()}</b>.</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/10 via-slate-900 to-slate-950">
            <div className="flex items-center space-x-2.5 mb-4">
              <CheckSquare className="w-5 h-5 text-emerald-400" />
              <h2 className="text-xs font-bold text-white uppercase tracking-wider">Strategic Recommendations</h2>
            </div>
            
            <div className="space-y-3 text-xs text-slate-300">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <p className="leading-relaxed">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Business Insights timeline list */}
      {insights.length > 0 && (
        <div className="glass-card p-6 rounded-3xl border">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
            <Lightbulb className="w-4.5 h-4.5 text-brand-500" />
            <span>Actionable Business Insights</span>
          </h3>

          <div className="space-y-3 text-xs">
            {insights.map((ins, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-850 flex items-start space-x-3 text-slate-300 leading-relaxed">
                <span className="text-[10px] font-extrabold text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded border border-brand-500/20">
                  INSIGHT {idx + 1}
                </span>
                <p>{ins}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Descriptive statistics matrix table */}
      {Object.keys(stats).length > 0 && (
        <div className="glass-card p-6 rounded-3xl border border-slate-850">
          <div className="flex items-center space-x-2.5 mb-4">
            <TableIcon className="w-4 h-4 text-brand-500" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Numerical Statistical Profile</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Feature Column</th>
                  <th className="px-4 py-3">Mean</th>
                  <th className="px-4 py-3">Median</th>
                  <th className="px-4 py-3">Std Dev</th>
                  <th className="px-4 py-3">Min</th>
                  <th className="px-4 py-3">Max</th>
                  <th className="px-4 py-3">Skewness</th>
                  <th className="px-4 py-3">Kurtosis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px] bg-slate-950/20">
                {Object.entries(stats).map(([col, st]) => (
                  <tr key={col} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-semibold text-white font-sans text-xs">{col}</td>
                    <td className="px-4 py-3">{st.mean?.toLocaleString()}</td>
                    <td className="px-4 py-3">{st.median?.toLocaleString()}</td>
                    <td className="px-4 py-3">{st.std?.toLocaleString()}</td>
                    <td className="px-4 py-3">{st.min?.toLocaleString()}</td>
                    <td className="px-4 py-3">{st.max?.toLocaleString()}</td>
                    <td className="px-4 py-3">{st.skewness}</td>
                    <td className="px-4 py-3 text-brand-400 font-bold">{st.kurtosis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Chart recommendations and visualization maps */}
      {chartRecommendations.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <BarChart3 className="w-4.5 h-4.5 text-brand-500" />
            <span>AI Chart Recommendation Engine</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {chartRecommendations.map((rec, idx) => (
              <div key={idx} className="glass-card p-6 rounded-3xl border flex flex-col justify-between space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-1">{rec.title}</h4>
                  <span className="text-[9px] font-extrabold uppercase bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20">
                    Recommended: {rec.type}
                  </span>
                </div>

                <div className="h-64">
                  {rec.type === 'Line' && <RevenueTrendAreaChart />}
                  {rec.type === 'Bar' && <MonthlyGrowthChart />}
                  {rec.type === 'Pie' && <DistributionPieChart />}
                  {rec.type === 'Scatter' && <PredictionAccuracyChart />}
                  {rec.type === 'Histogram' && <TopProductsChart />}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-start space-x-2 text-[11px] text-slate-400 leading-relaxed">
                  <Info className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <p><b>AI Rationale:</b> {rec.reason || rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correlation matrix Heatmap */}
      {Object.keys(correlation).length > 0 && (
        <div className="glass-card p-6 rounded-3xl border">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div className="flex items-center space-x-2">
              <Grid className="w-4.5 h-4.5 text-brand-500" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Correlation Heatmap Matrix</h3>
            </div>

            {/* Pearson / Spearman toggle filters */}
            <div className="flex space-x-2">
              <button
                onClick={() => setCorrType('pearson')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition ${
                  corrType === 'pearson' ? 'bg-brand-605 bg-brand-600 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                Pearson
              </button>
              <button
                onClick={() => setCorrType('spearman')}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition ${
                  corrType === 'spearman' ? 'bg-brand-605 bg-brand-600 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                Spearman
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs">
              <thead>
                <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <th className="px-4 py-3 text-left">Feature</th>
                  {Object.keys(correlation).map(c => <th key={c} className="px-4 py-3">{c}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {Object.keys(correlation).map(r => (
                  <tr key={r}>
                    <td className="px-4 py-3 text-left font-semibold text-white font-sans text-xs">{r}</td>
                    {Object.keys(correlation).map(c => {
                      const val = correlation[r][c] || 0;
                      const absVal = Math.abs(val);
                      const bgClass = absVal === 1 ? 'bg-brand-600/40 text-brand-200' :
                        absVal > 0.5 ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-900/40 text-slate-400';
                      return (
                        <td key={c} className={`px-4 py-3 ${bgClass}`}>
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
