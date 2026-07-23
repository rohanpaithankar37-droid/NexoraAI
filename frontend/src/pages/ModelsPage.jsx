import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Cpu, 
  Layers, 
  Activity, 
  Database, 
  Target, 
  Trash2, 
  FolderOpen, 
  Play, 
  RefreshCw,
  TrendingUp,
  Download,
  AlertTriangle,
  HelpCircle,
  FileSpreadsheet,
  CheckCircle2,
  ListFilter
} from 'lucide-react';
import { formatDate } from '../utils/formatters';

const ModelsPage = () => {
  const { datasets, fetchDatasets, showToast } = useApp();

  const [models, setModels] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('Random Forest');
  const [targetColumn, setTargetColumn] = useState('');
  const [training, setTraining] = useState(false);
  const [progress, setProgress] = useState(0);

  // Prediction Playground states
  const [selectedModel, setSelectedModel] = useState(null);
  const [predFile, setPredFile] = useState(null);
  const [predLoading, setPredLoading] = useState(false);
  const [predictionResults, setPredictionResults] = useState(null);

  useEffect(() => {
    loadModelsAndHistory();
  }, []);

  const loadModelsAndHistory = async () => {
    try {
      setLoading(true);
      const [modelsRes, historyRes] = await Promise.all([
        api.get('/models/compare'),
        api.get('/models/history')
      ]);

      if (modelsRes.data.status === 'success') {
        setModels(modelsRes.data.models);
      }
      if (historyRes.data.status === 'success') {
        setHistory(historyRes.data.history);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load AutoML registry records', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTrain = async (e) => {
    e.preventDefault();
    if (!selectedDatasetId || !targetColumn) {
      showToast('Dataset and target column parameters are required', 'error');
      return;
    }

    setTraining(true);
    setProgress(15);
    const progressInterval = setInterval(() => {
      setProgress(p => (p < 85 ? p + 20 : p));
    }, 400);

    try {
      const res = await api.post('/models/train', {
        datasetId: selectedDatasetId,
        algorithm: selectedAlgorithm,
        targetColumn
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (res.data.status === 'success') {
        showToast('AutoML training complete', 'success');
        await loadModelsAndHistory();
        setSelectedDatasetId('');
        setTargetColumn('');
      }
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      showToast(err.response?.data?.message || 'AutoML training failed', 'error');
    } finally {
      setTraining(false);
    }
  };

  const handleDeploy = async (id) => {
    try {
      const res = await api.put(`/models/${id}/deploy`);
      if (res.data.status === 'success') {
        showToast('Model deployed. Predict endpoints are active.', 'success');
        await loadModelsAndHistory();
      }
    } catch (err) {
      showToast('Failed to deploy selected model', 'error');
    }
  };

  const handlePredictSubmit = async (e) => {
    e.preventDefault();
    if (!selectedModel || !predFile) {
      showToast('Please select deployed model and prediction batch file', 'error');
      return;
    }

    setPredLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', predFile);
      
      const id = selectedModel._id || selectedModel.id;
      const res = await api.post(`/models/${id}/predict`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.status === 'success') {
        setPredictionResults(res.data.predictionRecord);
        showToast('Batch predictions complete', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Prediction execution failed', 'error');
    } finally {
      setPredLoading(false);
    }
  };

  // Find columns of selected dataset to train on
  const activeDataset = datasets.find(d => (d._id === selectedDatasetId || d.id === selectedDatasetId));
  const numericColumns = activeDataset?.columns?.filter(c => c.type === 'Numeric' || c.type === 'Currency') || [];

  // Identify best model based on R2 score (or default metric)
  const bestModel = models.reduce((best, current) => {
    const bestScore = best?.metrics?.r2Score || best?.metrics?.accuracy || 0;
    const currentScore = current?.metrics?.r2Score || current?.metrics?.accuracy || 0;
    return currentScore > bestScore ? current : best;
  }, null);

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

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">AutoML & Model Registry</h1>
        <p className="text-xs text-slate-400 mt-1">
          Train multiple model algorithms, validate hyperparameter metrics, deploy model endpoints, and predict new targets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AutoML Training Configuration Portal */}
        <div className="glass-card p-6 rounded-3xl border flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Cpu className="w-4 h-4 text-brand-500" />
              <span>AutoML Trainer Pipeline</span>
            </h3>

            <form onSubmit={handleTrain} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Dataset Ingest</label>
                <select
                  value={selectedDatasetId}
                  onChange={(e) => setSelectedDatasetId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                  required
                >
                  <option value="">Select Dataset</option>
                  {datasets.map(d => (
                    <option key={d._id || d.id} value={d._id || d.id}>{d.datasetName || d.fileName}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Algorithm Target</label>
                <select
                  value={selectedAlgorithm}
                  onChange={(e) => setSelectedAlgorithm(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                >
                  <option value="Random Forest">Random Forest</option>
                  <option value="XGBoost">XGBoost</option>
                  <option value="Decision Tree">Decision Tree</option>
                  <option value="Linear Regression">Linear Regression</option>
                  <option value="Logistic Regression">Logistic Regression</option>
                  <option value="KNN">KNN</option>
                  <option value="SVM">SVM</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Target Feature Column</label>
                <select
                  value={targetColumn}
                  onChange={(e) => setTargetColumn(e.target.value)}
                  disabled={!selectedDatasetId}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                  required
                >
                  <option value="">Select Column Target</option>
                  {activeDataset?.columns?.map(col => (
                    <option key={col.name} value={col.name}>{col.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={training}
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-505 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1 shadow-lg shadow-brand-500/25 mt-4"
              >
                {training ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{training ? 'Training Model...' : 'Start Training Run'}</span>
              </button>
            </form>
          </div>

          {training && (
            <div className="space-y-2 mt-4">
              <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                <div className="bg-brand-500 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>TUNING HYPERPARAMETERS</span>
                <span>{progress}%</span>
              </div>
            </div>
          )}
        </div>

        {/* Prediction batch playground panel */}
        <div className="glass-card p-6 rounded-3xl border lg:col-span-2 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Play className="w-4 h-4 text-brand-400 animate-pulse" />
              <span>Predictions Batch Playground</span>
            </h3>

            <form onSubmit={handlePredictSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Deployed Model</label>
                <select
                  value={selectedModel ? (selectedModel._id || selectedModel.id) : ''}
                  onChange={(e) => setSelectedModel(models.find(m => (m._id === e.target.value || m.id === e.target.value)))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-brand-500"
                  required
                >
                  <option value="">Select Deployed Model</option>
                  {models.filter(m => m.status === 'Deployed').map(m => (
                    <option key={m._id || m.id} value={m._id || m.id}>{m.modelName} ({m.algorithm})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Batch Spreadsheet (.csv, .xlsx)</label>
                <input
                  type="file"
                  accept=".csv, .xlsx"
                  onChange={(e) => setPredFile(e.target.files[0])}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-850 rounded-xl text-xs text-slate-400 focus:outline-none"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={predLoading}
                  className="w-full md:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-505 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1"
                >
                  {predLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Generate Predictions</span>
                </button>
              </div>
            </form>
          </div>

          {predictionResults && (
            <div className="mt-6 border-t border-slate-850 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Predicted Counts: <b>{predictionResults.predictionsCount} rows</b></span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">
                  Avg Conf: {predictionResults.confidenceScore}%
                </span>
              </div>
              <div className="overflow-x-auto border border-slate-850 rounded-xl max-h-[150px]">
                <table className="w-full text-left text-[11px] text-slate-300">
                  <thead className="bg-slate-950 sticky top-0 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      <th className="px-3 py-2">Row Index</th>
                      <th className="px-3 py-2">Predicted Target</th>
                      <th className="px-3 py-2">Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictionResults.resultsPreview?.map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-850 hover:bg-slate-800/40">
                        <td className="px-3 py-2 font-mono">{idx + 1}</td>
                        <td className="px-3 py-2 font-mono text-emerald-400 font-bold">${row.predicted_target}</td>
                        <td className="px-3 py-2 font-mono text-slate-400">{row.confidence}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Models registry comparison list */}
      <div className="glass-card rounded-3xl border overflow-hidden shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-850 flex items-center justify-between">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Models Scorecard comparison</h3>
          {bestModel && (
            <span className="text-[10px] font-extrabold text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded border border-brand-500/20">
              Best Model: {bestModel.modelName} ({bestModel.metrics?.r2Score || bestModel.metrics?.accuracy})
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Model Name</th>
                <th className="px-6 py-4">Algorithm</th>
                <th className="px-6 py-4">Task Type</th>
                <th className="px-6 py-4">Target Feature</th>
                <th className="px-6 py-4 text-center">Score Metric</th>
                <th className="px-6 py-4 text-center">Version</th>
                <th className="px-6 py-4 text-center">Deploy Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/20">
              {models.length > 0 ? (
                models.map(m => (
                  <tr key={m._id || m.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4 font-bold text-white flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-brand-500" />
                      <span>{m.modelName}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{m.algorithm}</td>
                    <td className="px-6 py-4 text-slate-400">{m.type}</td>
                    <td className="px-6 py-4 font-mono">{m.targetColumn}</td>
                    <td className="px-6 py-4 text-center font-mono text-emerald-400 font-bold">
                      {m.type === 'Regression' ? `R²: ${m.metrics?.r2Score}` : `Acc: ${m.metrics?.accuracy}`}
                    </td>
                    <td className="px-6 py-4 text-center text-slate-500 font-mono">{m.version}</td>
                    <td className="px-6 py-4 text-center">
                      {m.status === 'Deployed' ? (
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                          Deployed Endpoint
                        </span>
                      ) : (
                        <button
                          onClick={() => handleDeploy(m._id || m.id)}
                          className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold border border-slate-700 transition"
                        >
                          Deploy Model
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-slate-500">No models trained. Ingest datasets and trigger AutoML pipelines.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model history run audits logs */}
      {history.length > 0 && (
        <div className="glass-card rounded-3xl border overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-850">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">AutoML Training Run History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-400">
              <thead className="bg-slate-900/60 font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3">Dataset Name</th>
                  <th className="px-6 py-3">Algorithm</th>
                  <th className="px-6 py-3">Target Column</th>
                  <th className="px-6 py-3 text-center">Training Time</th>
                  <th className="px-6 py-3 text-center">Status</th>
                  <th className="px-6 py-3">Completed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/20">
                {history.map(h => (
                  <tr key={h._id || h.id} className="hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-semibold text-white">{h.datasetName}</td>
                    <td className="px-6 py-3">{h.algorithm}</td>
                    <td className="px-6 py-3 font-mono">{h.targetColumn}</td>
                    <td className="px-6 py-3 text-center font-mono">{h.durationSeconds}s</td>
                    <td className="px-6 py-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {h.status}
                      </span>
                    </td>
                    <td className="px-6 py-3 font-mono text-[11px]">{formatDate(h.trainedAt || h.createdAt)}</td>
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

export default ModelsPage;
