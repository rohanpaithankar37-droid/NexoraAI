import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import api, { datasetAPI } from '../services/api';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  Table as TableIcon,
  Sparkles,
  ArrowRight,
  Database,
  Tag,
  AlignLeft,
  X,
  RefreshCw,
  Info,
  ShieldCheck,
  Percent,
  ListFilter
} from 'lucide-react';

const UploadPage = () => {
  const { fetchDatasets, setSelectedDataset, showToast } = useApp();
  const navigate = useNavigate();

  // Form parameters
  const [datasetName, setDatasetName] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Dry-run preview data state
  const [previewData, setPreviewData] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  // Drag handles
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      await validateAndProcessFile(droppedFile);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      await validateAndProcessFile(selectedFile);
    }
  };

  // Perform dry-run preview and initial validation checks
  const validateAndProcessFile = async (selectedFile) => {
    setPreviewError('');
    setPreviewData(null);

    // 1. Extension validation check
    const allowed = ['.csv', '.xls', '.xlsx'];
    const name = selectedFile.name.toLowerCase();
    const isAllowed = allowed.some(ext => name.endsWith(ext));
    if (!isAllowed) {
      showToast('Unsupported format. Only CSV or Excel allowed', 'error');
      setPreviewError('Unsupported file format. Please drop a valid CSV/Excel file.');
      return;
    }

    // 2. Size validation check (100MB limit)
    const maxSize = 100 * 1024 * 1024;
    if (selectedFile.size > maxSize) {
      showToast('File size exceeds 100 MB limit', 'error');
      setPreviewError('File exceeds the maximum 100 MB limit.');
      return;
    }

    setFile(selectedFile);
    
    // Automatically fill datasetName with original filename as default suggestion
    const nameSuggestion = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, ' ');
    setDatasetName(nameSuggestion);

    // Trigger dry-run preview API
    setPreviewLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      const res = await api.post('/datasets/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.status === 'success') {
        setPreviewData(res.data.preview);
        showToast('File pre-validated successfully', 'success');
      }
    } catch (err) {
      setFile(null);
      setPreviewError(err.response?.data?.message || 'File parsing failure or empty spreadsheet');
      showToast('Dry-run parsing failed', 'error');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Submit final validated dataset details to DB storage
  const handleIngest = async (e) => {
    e.preventDefault();
    if (!file || !previewData) {
      showToast('Please select and pre-validate a dataset first', 'error');
      return;
    }
    if (!datasetName.trim()) {
      showToast('Dataset identifier name is required', 'error');
      return;
    }

    setUploading(true);
    setProgress(10);
    
    // Simulated upload progress
    const progressInterval = setInterval(() => {
      setProgress(prev => (prev < 90 ? prev + 15 : prev));
    }, 250);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('datasetName', datasetName);
      formData.append('description', description);
      formData.append('tags', tags);

      const response = await api.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (response.data.status === 'success') {
        showToast('Dataset ingested successfully', 'success');
        setSelectedDataset(response.data.dataset);
        await fetchDatasets();
        
        // Redirect to history registry
        setTimeout(() => {
          navigate('/app/history');
        }, 800);
      }
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      showToast(err.response?.data?.message || 'Ingestion failure', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    setFile(null);
    setPreviewData(null);
    setPreviewError('');
    setDatasetName('');
    setDescription('');
    setTags('');
  };

  // Color mappings for column data types badges
  const getTypeBadgeStyles = (type) => {
    switch (type) {
      case 'Numeric': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Categorical': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Currency': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Percentage': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'Date': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'Boolean': return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Dataset Ingestion Pipeline</h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload local CSV or Excel files. Pre-validate headers, structure, and quality completeness before final workspace ingestion.
        </p>
      </div>

      {/* Main Form and Dropzone */}
      {!previewData && !previewLoading && !uploading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Dropzone Area */}
          <div className="lg:col-span-2 space-y-4">
            <div 
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`glass-card p-12 rounded-3xl border-2 border-dashed text-center flex flex-col items-center justify-center min-h-[350px] transition duration-300 ${
                dragActive 
                  ? 'border-brand-500 bg-brand-500/5' 
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
              }`}
            >
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4 animate-bounce">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white">Drag & drop your local business file</h3>
              <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto">
                Supports spreadsheet formats (<b>.csv, .xls, .xlsx</b>) up to a maximum size of 100 MB.
              </p>

              <div className="mt-6">
                <label className="inline-flex items-center space-x-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 px-5 py-2.5 rounded-xl border border-slate-700 cursor-pointer transition">
                  <FileSpreadsheet className="w-4 h-4 text-brand-400" />
                  <span>Browse Local Drive</span>
                  <input 
                    type="file" 
                    accept=".csv, .xls, .xlsx" 
                    onChange={handleFileChange}
                    className="hidden" 
                  />
                </label>
              </div>
            </div>

            {previewError && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl text-xs font-bold flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>{previewError}</span>
              </div>
            )}
          </div>

          {/* Guidelines */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Info className="w-4 h-4 text-brand-500" />
              <span>Ingestion Guidelines</span>
            </h3>
            
            <ul className="space-y-3 text-xs text-slate-400 leading-relaxed">
              <li className="flex items-start space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <span>First row of sheets must represent valid column names/headers.</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <span>Columns holding dates should conform to standardized ISO patterns (YYYY-MM-DD).</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 shrink-0" />
                <span>Avoid empty rows or corrupted binary layouts. Empty tables will trigger rejection.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Loading pre-validation stats */}
      {previewLoading && (
        <div className="glass-card p-12 rounded-3xl border border-slate-800 text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-4 border-brand-500/25 border-t-brand-500 animate-spin mx-auto" />
          <div>
            <h3 className="text-base font-bold text-white">Pre-validating Dataset Architecture...</h3>
            <p className="text-xs text-slate-400 mt-1">Inspecting row counts, column structures, headers, and quality scores</p>
          </div>
        </div>
      )}

      {/* Uploading progress card */}
      {uploading && (
        <div className="glass-card p-10 rounded-3xl border border-slate-800 text-center space-y-6 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Ingesting File into DB...</h3>
            <p className="text-xs text-slate-400">Saving layout metadata, statistics, and sample preview rows</p>
          </div>
          <div className="space-y-2">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>SAVING</span>
              <span>{progress}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Interactive dry-run Preview Workspace (after dry-run API returns) */}
      {previewData && !previewLoading && !uploading && (
        <div className="space-y-8">
          {/* Metadata Fields Ingestion Form */}
          <div className="glass-card p-6 rounded-3xl border border-brand-500/20 bg-brand-950/5 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center space-x-3 mb-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Configure Ingestion Parameters</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 flex items-center space-x-1.5">
                    <Database className="w-3.5 h-3.5" />
                    <span>Workspace Dataset Name</span>
                  </label>
                  <input
                    type="text"
                    value={datasetName}
                    onChange={(e) => setDatasetName(e.target.value)}
                    placeholder="e.g. Sales Forecast Q2"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-brand-500 transition-colors"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 flex items-center space-x-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Metadata Tags (Comma separated)</span>
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g. marketing, sales, 2026"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-brand-500 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400 flex items-center space-x-1.5">
                  <AlignLeft className="w-3.5 h-3.5" />
                  <span>Description / Workspace Context</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe analysis goals or sources of sheet..."
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-brand-500 transition-colors resize-none"
                />
              </div>
            </div>

            {/* Ingestion control trigger */}
            <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div className="space-y-2">
                <span className="text-[9px] font-extrabold uppercase bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20">Pre-validated</span>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">
                  Review the column properties, quality checklist, and sample data below. Click Ingest to save.
                </p>
              </div>

              <div className="flex space-x-2 mt-4">
                <button
                  onClick={handleCancel}
                  className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  Discard
                </button>
                <button
                  onClick={handleIngest}
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold transition shadow-lg shadow-brand-500/25 flex items-center justify-center space-x-1"
                >
                  <span>Ingest File</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Quality Summary stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[10px] uppercase font-bold text-slate-400">Total Rows</span>
              <p className="text-xl font-extrabold text-white mt-1">{previewData.rows}</p>
            </div>
            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[10px] uppercase font-bold text-slate-400">Features (Columns)</span>
              <p className="text-xl font-extrabold text-white mt-1">{previewData.columns?.length || 0}</p>
            </div>
            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[10px] uppercase font-bold text-slate-400">Missing Values</span>
              <p className="text-xl font-extrabold text-rose-500 mt-1">
                {previewData.qualitySummary?.missingValues || 0} ({previewData.qualitySummary?.nullPercentage || 0}%)
              </p>
            </div>
            <div className="glass-card p-4.5 rounded-2xl border border-slate-850">
              <span className="text-[10px] uppercase font-bold text-slate-400">Dataset Health Score</span>
              <p className="text-xl font-extrabold text-emerald-400 mt-1">{previewData.qualitySummary?.completenessScore || 100}%</p>
            </div>
          </div>

          {/* Column classification and structure list */}
          <div className="glass-card p-6 rounded-3xl border border-slate-850">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <ListFilter className="w-4 h-4 text-brand-500" />
              <span>Feature Types & Completeness Report</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {previewData.columns?.map((col) => (
                <div key={col.name} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="space-y-1 max-w-[65%] min-w-0">
                    <p className="text-xs font-bold text-white truncate">{col.name}</p>
                    <div className="flex space-x-1.5 items-center text-[10px] text-slate-400">
                      <span>Unique: {col.uniqueValues}</span>
                      <span>•</span>
                      <span>Missing: {col.missingCount}</span>
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <span className={`px-2 py-0.5 rounded border text-[9px] font-extrabold uppercase ${getTypeBadgeStyles(col.type)}`}>
                      {col.type}
                    </span>
                    <div className="text-[9px] text-slate-500">
                      Comp: {col.completeness}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview rows table sample */}
          <div className="glass-card p-6 rounded-3xl border border-slate-850">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <TableIcon className="w-4 h-4 text-brand-500" />
                <span>Parsed Spreadsheet Sample Preview</span>
              </h3>
              <span className="text-[10px] text-slate-400">Displaying first 20 records</span>
            </div>

            <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900 sticky top-0 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    {previewData.columns?.map((col) => (
                      <th key={col.name} className="px-4 py-3 min-w-[120px]">{col.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-950/20">
                  {previewData.previewData?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      {previewData.columns?.map((col) => (
                        <td key={col.name} className="px-4 py-2.5 font-mono text-[11px] truncate max-w-[180px]">
                          {String(row[col.name] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
