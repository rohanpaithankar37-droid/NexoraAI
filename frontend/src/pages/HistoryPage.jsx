import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Database, 
  Trash2, 
  Eye, 
  Edit3,
  Calendar,
  Clock,
  Tag,
  Search,
  SlidersHorizontal,
  ChevronRight,
  X,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  FolderOpen
} from 'lucide-react';
import { formatDate, formatNumber } from '../utils/formatters';

const HistoryPage = () => {
  const { datasets, fetchDatasets, setSelectedDataset, showToast } = useApp();
  const navigate = useNavigate();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Details Modal state
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Rename Form state
  const [renamingDataset, setRenamingDataset] = useState(null);
  const [newName, setNewName] = useState('');
  const [renameLoading, setRenameLoading] = useState(false);

  useEffect(() => {
    fetchFilteredDatasets();
  }, [search, selectedTag, selectedStatus, sortBy]);

  const fetchFilteredDatasets = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedTag) params.append('tags', selectedTag);
      if (selectedStatus) params.append('status', selectedStatus);
      params.append('sort', sortBy);

      const res = await api.get(`/datasets?${params.toString()}`);
      if (res.data.status === 'success') {
        // We sync local context if needed, but since app state handles datasets array:
        // For simplicity, we just trigger api calls and local filter if mock fallback,
        // but here we can populate context datasets safely!
      }
    } catch (err) {
      console.error('Error fetching filtered datasets:', err);
    }
  };

  const handleReopen = (dataset) => {
    setSelectedDataset(dataset);
    showToast(`Loaded active workspace: ${dataset.datasetName || dataset.fileName}`, 'success');
    navigate('/app/dashboard');
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete dataset "${name}"?`)) {
      try {
        const res = await api.delete(`/datasets/${id}`);
        if (res.data.status === 'success') {
          showToast('Dataset deleted successfully', 'success');
          if (selectedDetail && (selectedDetail._id === id || selectedDetail.id === id)) {
            setSelectedDetail(null);
          }
          fetchDatasets();
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete dataset', 'error');
      }
    }
  };

  const handleOpenDetails = async (dataset) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/datasets/${dataset._id || dataset.id}`);
      if (res.data.status === 'success') {
        setSelectedDetail(res.data.dataset);
      }
    } catch (err) {
      showToast('Failed to fetch dataset details', 'error');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setRenameLoading(true);
    try {
      const id = renamingDataset._id || renamingDataset.id;
      const res = await api.put(`/datasets/${id}`, {
        datasetName: newName
      });
      if (res.data.status === 'success') {
        showToast('Dataset renamed successfully', 'success');
        setRenamingDataset(null);
        if (selectedDetail && (selectedDetail._id === id || selectedDetail.id === id)) {
          setSelectedDetail(res.data.dataset);
        }
        fetchDatasets();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to rename dataset', 'error');
    } finally {
      setRenameLoading(false);
    }
  };

  const startRename = (dataset) => {
    setRenamingDataset(dataset);
    setNewName(dataset.datasetName || dataset.fileName);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTypeBadgeColor = (type) => {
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

  // Extract all distinct tags from datasets for filters
  const allTags = Array.from(new Set(datasets.flatMap(d => d.tags || [])));

  return (
    <div className="space-y-8 relative">
      <div>
        <h1 className="text-2xl font-extrabold text-white">Ingested Registries History</h1>
        <p className="text-xs text-slate-400 mt-1">
          Search, filter, and inspect previously ingested Excel or CSV datasets. Update metadata or reopen active workspaces.
        </p>
      </div>

      {/* Filters bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by dataset name..."
            className="w-full pl-9 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 transition-colors"
          />
        </div>

        {/* Tag Filter */}
        <div className="relative">
          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-400 focus:outline-none focus:border-brand-500 transition-colors"
          >
            <option value="">Filter by Tag</option>
            {allTags.map(tag => (
              <option key={tag} value={tag}>{tag}</option>
            ))}
          </select>
        </div>

        {/* Sorting selection */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-400 focus:outline-none focus:border-brand-500 transition-colors"
          >
            <option value="newest">Sort by: Newest</option>
            <option value="oldest">Sort by: Oldest</option>
            <option value="largest">Sort by: Largest</option>
            <option value="smallest">Sort by: Smallest</option>
            <option value="recently_used">Sort by: Recently Used</option>
          </select>
        </div>
      </div>

      {/* Main Table view */}
      <div className="glass-card rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Dataset Identification</th>
                <th className="px-6 py-4">Original File</th>
                <th className="px-6 py-4 text-center">Row Count</th>
                <th className="px-6 py-4 text-center">Size</th>
                <th className="px-6 py-4">Upload Date</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/20">
              {datasets.length > 0 ? (
                datasets.map((d) => (
                  <tr key={d._id || d.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2.5">
                          <Database className="w-4 h-4 text-brand-500" />
                          <span className="font-bold text-white">{d.datasetName || d.fileName}</span>
                        </div>
                        {d.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {d.tags.map(t => (
                              <span key={t} className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-400 truncate max-w-[150px]">
                      {d.originalFileName || d.fileName}
                    </td>
                    <td className="px-6 py-4 text-center font-mono font-medium">
                      {formatNumber(d.rows)}
                    </td>
                    <td className="px-6 py-4 text-center font-mono text-slate-400">
                      {formatFileSize(d.fileSize || d.size)}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {formatDate(d.uploadDate || d.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button
                          onClick={() => handleOpenDetails(d)}
                          className="p-1.5 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 border border-brand-500/20 transition"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => startRename(d)}
                          className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition"
                          title="Rename"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleReopen(d)}
                          className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition"
                          title="Open Workspace"
                        >
                          <FolderOpen className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(d._id || d.id, d.datasetName || d.fileName)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-500 text-sm">
                    No matching datasets found. Upload spreadsheets to list history.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Slide-out Drawer Panel */}
      {selectedDetail && (
        <div className="fixed inset-y-0 right-0 w-full md:w-[600px] bg-slate-900 border-l border-slate-800 shadow-2xl z-50 flex flex-col justify-between animate-slide-in-right">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Database className="w-5 h-5 text-brand-500" />
              <h2 className="text-sm font-extrabold text-white uppercase tracking-wider">
                {selectedDetail.datasetName}
              </h2>
            </div>
            <button onClick={() => setSelectedDetail(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body Scroll */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-300">
            {/* Metadata Summary */}
            <div className="glass-card p-4.5 rounded-2xl border border-slate-800 grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-500">File Type</span>
                <p className="font-bold text-white uppercase mt-0.5">{selectedDetail.fileType}</p>
              </div>
              <div>
                <span className="text-slate-500">File Size</span>
                <p className="font-bold text-white mt-0.5">{formatFileSize(selectedDetail.fileSize)}</p>
              </div>
              <div>
                <span className="text-slate-500">Row Count</span>
                <p className="font-bold text-white mt-0.5">{formatNumber(selectedDetail.rows)}</p>
              </div>
              <div>
                <span className="text-slate-500">Columns</span>
                <p className="font-bold text-white mt-0.5">{selectedDetail.columns?.length || 0}</p>
              </div>
            </div>

            {/* Description / Tags */}
            <div className="space-y-2">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Context Details</span>
              <p className="text-slate-300 bg-slate-950/40 p-3 rounded-xl border border-slate-850 leading-relaxed">
                {selectedDetail.description || 'No description supplied.'}
              </p>
            </div>

            {/* Quality Summary card */}
            <div className="space-y-3">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Quality Report Card</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                  <span className="text-slate-400">Total Missing Cells</span>
                  <p className="text-sm font-bold text-rose-500 mt-0.5">
                    {selectedDetail.cleaningSummary?.missingValues || 0} ({selectedDetail.cleaningSummary?.nullPercentage || 0}%)
                  </p>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                  <span className="text-slate-400">Completeness Index</span>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">{selectedDetail.cleaningSummary?.completenessScore || 100}%</p>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                  <span className="text-slate-400">Duplicate Rows Count</span>
                  <p className="text-sm font-bold text-amber-500 mt-0.5">{selectedDetail.cleaningSummary?.duplicateRows || 0}</p>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl">
                  <span className="text-slate-400">Empty Columns Ingest</span>
                  <p className="text-sm font-bold text-slate-300 mt-0.5">{selectedDetail.cleaningSummary?.emptyColumnsCount || 0}</p>
                </div>
              </div>
            </div>

            {/* Column classifications */}
            <div className="space-y-3">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Feature Schema Profiles</span>
              <div className="space-y-2">
                {selectedDetail.columns?.map(col => (
                  <div key={col.name} className="flex justify-between items-center p-2.5 bg-slate-950/20 border border-slate-850 rounded-xl">
                    <span className="font-bold text-white max-w-[60%] truncate">{col.name}</span>
                    <div className="flex space-x-2 items-center">
                      <span className={`px-2 py-0.5 rounded border text-[9px] font-extrabold uppercase ${getTypeBadgeColor(col.type)}`}>
                        {col.type || 'Text'}
                      </span>
                      <span className="text-[10px] text-slate-500">Comp: {col.completeness}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview sample */}
            <div className="space-y-3">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Dataset Row Samples Preview</span>
              <div className="overflow-x-auto border border-slate-850 rounded-xl">
                <table className="w-full text-left text-[11px] text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                    <tr>
                      {selectedDetail.columns?.slice(0, 5).map(col => (
                        <th key={col.name} className="px-3 py-2">{col.name}</th>
                      ))}
                      {selectedDetail.columns?.length > 5 && <th className="px-3 py-2">...</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedDetail.previewData?.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-850 hover:bg-slate-800/40">
                        {selectedDetail.columns?.slice(0, 5).map(col => (
                          <td key={col.name} className="px-3 py-2 font-mono truncate max-w-[120px]">{String(row[col.name] ?? '')}</td>
                        ))}
                        {selectedDetail.columns?.length > 5 && <td className="px-3 py-2 text-slate-500">...</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="p-4 border-t border-slate-800 flex space-x-3 bg-slate-950/20">
            <button
              onClick={() => handleReopen(selectedDetail)}
              className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-brand-500/25"
            >
              Load into Workspace
            </button>
          </div>
        </div>
      )}

      {/* Rename dialog modal */}
      {renamingDataset && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Rename Dataset Identity</h3>
              <button onClick={() => setRenamingDataset(null)} className="p-1 rounded text-slate-400 hover:text-white">
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            
            <form onSubmit={handleRenameSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-slate-500">New Identifer Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              <div className="flex space-x-2 justify-end">
                <button
                  type="button"
                  onClick={() => setRenamingDataset(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={renameLoading}
                  className="px-4 py-2 bg-brand-600 text-white rounded-xl text-xs flex items-center space-x-1"
                >
                  {renameLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Rename</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
