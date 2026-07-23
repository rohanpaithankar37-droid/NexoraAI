import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { predictAPI } from '../services/api';
import ForecastLineChart from '../charts/ForecastLineChart';
import ClusterScatterPlot from '../charts/ClusterScatterPlot';
import { 
  BrainCircuit, 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles,
  Sliders,
  RefreshCw,
  Cpu,
  Clock,
  Gauge
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

const PredictionPage = () => {
  const { selectedDataset, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('forecasting'); // forecasting | segmentation | anomaly
  
  // Forecasting State
  const [days, setDays] = useState(90);
  const [forecastData, setForecastData] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Segmentation State
  const [clusters, setClusters] = useState(3);
  const [segmentData, setSegmentData] = useState(null);
  const [loadingSegment, setLoadingSegment] = useState(false);

  // Anomaly State
  const [contamination, setContamination] = useState(0.05);
  const [anomalyData, setAnomalyData] = useState(null);
  const [loadingAnomaly, setLoadingAnomaly] = useState(false);

  useEffect(() => {
    runForecasting();
    runSegmentation();
    runAnomalyDetection();
  }, [selectedDataset]);

  const runForecasting = async () => {
    try {
      setLoadingForecast(true);
      const datasetId = selectedDataset?._id || selectedDataset?.id || 'demo';
      const res = await predictAPI.sales({ datasetId, days });
      setForecastData(res.data);
      showToast('Model Training Completed', 'success');
      showToast('Prediction Ready', 'success');
    } catch (err) {
      console.error(err);
      showToast('Forecasting calculation failed', 'error');
    } finally {
      setLoadingForecast(false);
    }
  };

  const runSegmentation = async () => {
    try {
      setLoadingSegment(true);
      const datasetId = selectedDataset?._id || selectedDataset?.id || 'demo';
      const res = await predictAPI.segment({ datasetId, clusters });
      setSegmentData(res.data);
      showToast('Customer Segmentation Completed', 'success');
    } catch (err) {
      console.error(err);
      showToast('Segmentation failed', 'error');
    } finally {
      setLoadingSegment(false);
    }
  };

  const runAnomalyDetection = async () => {
    try {
      setLoadingAnomaly(true);
      const datasetId = selectedDataset?._id || selectedDataset?.id || 'demo';
      const res = await predictAPI.anomaly({ datasetId, contamination });
      setAnomalyData(res.data);
      showToast('Outlier Analysis Ready', 'success');
    } catch (err) {
      console.error(err);
      showToast('Anomaly scanning failed', 'error');
    } finally {
      setLoadingAnomaly(false);
    }
  };

  const forecastList = forecastData?.[`predictions_${days}_days`] || forecastData?.predictions_90_days || [];
  const modelsEvaluated = forecastData?.models_evaluated || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Machine Learning & Predictive Engine</h1>
        <p className="text-xs text-slate-400 mt-1">
          Scikit-learn algorithms for Sales Forecasting, K-Means Customer Segmentation, and Isolation Forest Anomaly Detection.
        </p>
      </div>

      {/* Module Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('forecasting')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'forecasting'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Sales Forecasting</span>
        </button>

        <button
          onClick={() => setActiveTab('segmentation')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'segmentation'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Customer Segmentation</span>
        </button>

        <button
          onClick={() => setActiveTab('anomaly')}
          className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
            activeTab === 'anomaly'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Anomaly Detection</span>
        </button>
      </div>

      {/* TAB 1: SALES FORECASTING */}
      {activeTab === 'forecasting' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Forecasting Model Hub</h3>
              <p className="text-xs text-slate-400 mt-1">
                Active Dataset: <b>{selectedDataset ? selectedDataset.fileName : 'sales_data.csv'}</b>
              </p>
            </div>

            <div className="flex items-center space-x-3 w-full md:w-auto">
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="bg-slate-900 text-xs text-slate-200 p-2.5 rounded-xl border border-slate-700 focus:outline-none"
              >
                <option value={30}>30 Days Horizon</option>
                <option value={60}>60 Days Horizon</option>
                <option value={90}>90 Days Horizon</option>
              </select>

              <button
                onClick={runForecasting}
                disabled={loadingForecast}
                className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-xl transition shadow-md whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingForecast ? 'animate-spin' : ''}`} />
                <span>Retrain ML Suite</span>
              </button>
            </div>
          </div>

          {/* Loading Progress (Enhancement 9) */}
          {loadingForecast && (
            <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-4 text-center">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-white">Training Regression Algorithms...</p>
                <p className="text-[10px] text-slate-500 font-mono">Fitting OLS & Random Forest trees on historical time steps</p>
              </div>
            </div>
          )}

          {!loadingForecast && forecastData && (
            <>
              {/* Prediction Confidence Card Block (Enhancement 5) */}
              {forecastList.length > 0 && (
                <div className="glass-card p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/20 to-slate-900 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Next Horizon Target Prediction</span>
                    <p className="text-2xl font-extrabold text-white mt-1">{formatCurrency(forecastList[0].predicted_value)}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Model Prediction Confidence</span>
                    <div className="flex items-center space-x-2 mt-1">
                      <Gauge className="w-5 h-5 text-indigo-400" />
                      <p className="text-2xl font-extrabold text-indigo-400">{forecastList[0].confidence_pct}%</p>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Expected Confidence Range Boundary</span>
                    <p className="text-xs font-bold text-slate-200 mt-2">
                      {formatCurrency(forecastList[0].range_min)} – {formatCurrency(forecastList[0].range_max)}
                    </p>
                  </div>
                </div>
              )}

              {/* Model Comparison Scorecard (Enhancement 4) */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Algorithms Registry & Performance Scorecard</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(modelsEvaluated).map(([key, m]) => {
                    const isBest = forecastData.best_model.includes(m.name) || forecastData.best_model.includes(key);
                    return (
                      <div 
                        key={key} 
                        className={`glass-card p-6 rounded-3xl border transition-all duration-300 ${
                          isBest 
                            ? 'border-indigo-500/40 bg-indigo-950/15 shadow-xl shadow-indigo-500/5' 
                            : 'border-slate-800 bg-slate-900/20'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-2">
                              <Cpu className={`w-4.5 h-4.5 ${isBest ? 'text-indigo-400' : 'text-slate-400'}`} />
                              <h4 className="text-xs font-extrabold text-white">{m.name}</h4>
                            </div>
                            <p className="text-[10px] text-slate-400 font-mono mt-1">Type: {m.algorithm}</p>
                          </div>
                          
                          {isBest && (
                            <span className="inline-flex items-center space-x-1 text-[9px] font-extrabold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Best Model Selected</span>
                            </span>
                          )}
                        </div>

                        {/* Model comparison stats details */}
                        <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold">R² Accuracy</span>
                            <p className="font-extrabold text-white text-xs mt-0.5">{m.r2_score}</p>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold">MAE</span>
                            <p className="font-bold text-purple-400 text-xs mt-0.5">{m.mae}</p>
                          </div>
                          <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80">
                            <span className="text-[9px] text-slate-400 uppercase font-bold">RMSE</span>
                            <p className="font-bold text-indigo-400 text-xs mt-0.5">{m.rmse}</p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Fit: {m.training_time_ms} ms</span>
                          </div>
                          <span>Confidence score: {m.confidence}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chart Line Forecast */}
              <div className="glass-card p-6 rounded-3xl border border-slate-800">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Historical vs Forecast Timeline</h3>
                <ForecastLineChart historical={forecastData.historical} predictions={forecastList} />
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: CUSTOMER SEGMENTATION */}
      {activeTab === 'segmentation' && (
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">K-Means Customer Segmentation</h3>
              <p className="text-xs text-slate-400 mt-1">Clusters profiles by Purchase Volume & Frequencies</p>
            </div>

            <div className="flex items-center space-x-3 w-full md:w-auto">
              <select
                value={clusters}
                onChange={(e) => setClusters(Number(e.target.value))}
                className="bg-slate-900 text-xs text-slate-200 p-2 rounded-xl border border-slate-700"
              >
                <option value={2}>2 Clusters</option>
                <option value={3}>3 Clusters</option>
                <option value={4}>4 Clusters</option>
              </select>

              <button
                onClick={runSegmentation}
                disabled={loadingSegment}
                className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2 rounded-xl transition whitespace-nowrap"
              >
                <RefreshCw className={`w-3 h-3 ${loadingSegment ? 'animate-spin' : ''}`} />
                <span>Run Clustering</span>
              </button>
            </div>
          </div>

          {loadingSegment && (
            <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-4 text-center animate-pulse">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Fitting K-Means dimensions...</p>
            </div>
          )}

          {!loadingSegment && segmentData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Object.entries(segmentData.segment_summary || {}).map(([segName, info]) => (
                  <div key={segName} className="glass-card p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400">{segName}</span>
                      <p className="text-2xl font-extrabold text-white mt-1">{info.count} Profiles</p>
                      <p className="text-xs text-slate-400">{info.percentage}% total distribution</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="glass-card p-6 rounded-3xl border border-slate-800">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Customer Cluster Scatter Plot (Spend vs Frequency)</h3>
                <ClusterScatterPlot points={segmentData.scatter_points} />
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: ANOMALY DETECTION */}
      {activeTab === 'anomaly' && (
        <div className="space-y-6">
          <div className="glass-card p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Isolation Forest Outlier scan</h3>
              <p className="text-xs text-slate-400 mt-1">Audit dataset records for abnormal margin deviations</p>
            </div>

            <div className="flex items-center space-x-3 w-full md:w-auto">
              <select
                value={contamination}
                onChange={(e) => setContamination(Number(e.target.value))}
                className="bg-slate-900 text-xs text-slate-200 p-2 rounded-xl border border-slate-700"
              >
                <option value={0.02}>2% Contamination</option>
                <option value={0.05}>5% Contamination</option>
                <option value={0.10}>10% Contamination</option>
              </select>

              <button
                onClick={runAnomalyDetection}
                disabled={loadingAnomaly}
                className="inline-flex items-center space-x-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-5 py-2 rounded-xl transition whitespace-nowrap"
              >
                <RefreshCw className={`w-3 h-3 ${loadingAnomaly ? 'animate-spin' : ''}`} />
                <span>Run Scan</span>
              </button>
            </div>
          </div>

          {loadingAnomaly && (
            <div className="glass-card p-8 rounded-3xl border border-slate-800 space-y-4 text-center animate-pulse">
              <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Scanning multidimensional Isolation trees...</p>
            </div>
          )}

          {!loadingAnomaly && anomalyData && (
            <div className="glass-card p-6 rounded-3xl border border-slate-800">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Flagged Outlier Transactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3">Row index</th>
                      <th className="px-4 py-3">Outlier Score</th>
                      <th className="px-4 py-3">Severity</th>
                      <th className="px-4 py-3">Profile metrics details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {anomalyData.flagged_rows?.length > 0 ? (
                      anomalyData.flagged_rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-semibold text-white">Row #{row.row_index}</td>
                          <td className="px-4 py-3 font-mono text-rose-400 font-bold">{row.anomaly_score}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.severity === 'High' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}>
                              {row.severity} Severity
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono">{JSON.stringify(row.details)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-6 text-slate-500">No outliers detected with current contamination rate.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PredictionPage;
