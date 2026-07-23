import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Bot, 
  Cpu, 
  Play, 
  Settings, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles,
  Info,
  Calendar,
  Clock,
  Layers,
  Lightbulb,
  CornerDownRight
} from 'lucide-react';

const AgentHubPage = () => {
  const { showToast } = useApp();

  const [agents, setAgents] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  // New multi-agent workflow parameters
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [selectedAgentSteps, setSelectedAgentSteps] = useState([]);

  useEffect(() => {
    loadAgentOrchestrations();
  }, []);

  const loadAgentOrchestrations = async () => {
    try {
      setLoading(true);
      const [agentsRes, workflowsRes, recsRes] = await Promise.all([
        api.get('/agents'),
        api.get('/agents/workflows'),
        api.get('/agents/recommendations')
      ]);

      if (agentsRes.data.status === 'success') setAgents(agentsRes.data.agents);
      if (workflowsRes.data.status === 'success') setWorkflows(workflowsRes.data.runs);
      if (recsRes.data.status === 'success') setRecommendations(recsRes.data.recommendations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAgent = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Active' ? 'Disabled' : 'Active';
    try {
      await api.put(`/agents/${id}/toggle`, { status: nextStatus });
      showToast(`Agent state updated to ${nextStatus}`, 'success');
      loadAgentOrchestrations();
    } catch (err) {
      showToast('Toggle agent status failed', 'error');
    }
  };

  const handleCreateWorkflow = async (e) => {
    e.preventDefault();
    if (!newWorkflowName || selectedAgentSteps.length === 0) return;
    try {
      const res = await api.post('/agents/workflows', {
        name: newWorkflowName,
        steps: selectedAgentSteps
      });
      if (res.data.status === 'success') {
        showToast('Autonomous workflow orchestration triggered', 'success');
        setNewWorkflowName('');
        setSelectedAgentSteps([]);
        loadAgentOrchestrations();
      }
    } catch (err) {
      showToast('Workflow trigger failed', 'error');
    }
  };

  const handleToggleStepSelection = (agentName) => {
    if (selectedAgentSteps.includes(agentName)) {
      setSelectedAgentSteps(selectedAgentSteps.filter(s => s !== agentName));
    } else {
      setSelectedAgentSteps([...selectedAgentSteps, agentName]);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/3" />
        <div className="h-4 bg-slate-800 rounded w-1/2" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-48 bg-slate-800 rounded-3xl" />
          <div className="h-48 bg-slate-800 rounded-3xl" />
          <div className="h-48 bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-white">AI Agent Hub & Orchestration</h1>
        <p className="text-xs text-slate-400 mt-1">Deploy autonomous intelligence agents to clean tables, train predictors, and compile BI scorecards.</p>
      </div>

      {/* Agents status card deck */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {agents.map(agent => (
          <div key={agent._id || agent.id} className="glass-card p-6 rounded-3xl border flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 bg-brand-500/10 rounded-2xl text-brand-400">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">{agent.name}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">{agent.role}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggleAgent(agent._id || agent.id, agent.status)}
                className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase transition ${
                  agent.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-850 text-slate-400'
                }`}
              >
                {agent.status}
              </button>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-850/80 text-[10px] text-slate-500">
              <span>Task Accuracy: <b>{agent.accuracyPercent}%</b></span>
              <span>Completed: <b>{agent.tasksCompleted} runs</b></span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workflow Drag Orchestrator Form */}
        <div className="glass-card p-6 rounded-3xl border space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
              <Cpu className="w-4 h-4 text-brand-500" />
              <span>Multi-Agent Planner</span>
            </h3>

            <form onSubmit={handleCreateWorkflow} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-400">Workflow Name</label>
                <input
                  type="text"
                  value={newWorkflowName}
                  onChange={(e) => setNewWorkflowName(e.target.value)}
                  placeholder="e.g. Sales Forecast pipeline"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-850 rounded-xl text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Select Collaborative Sequence</label>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {agents.map(a => (
                    <label key={a._id || a.id} className="flex items-center space-x-2.5 p-2 bg-slate-950/40 rounded-xl border border-slate-850 hover:border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedAgentSteps.includes(a.name)}
                        onChange={() => handleToggleStepSelection(a.name)}
                        className="rounded bg-slate-800 border-slate-700 text-brand-600"
                      />
                      <span className="text-[11px] text-slate-300 font-semibold">{a.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-brand-600 hover:bg-brand-505 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-lg shadow-brand-500/25 mt-4"
              >
                <Play className="w-4 h-4" />
                <span>Execute Automation</span>
              </button>
            </form>
          </div>
        </div>

        {/* Live Multi-Agent orchestrator pipeline visualization */}
        <div className="glass-card p-6 rounded-3xl border lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
            <Layers className="w-4 h-4 text-brand-450 text-brand-400" />
            <span>Active Orchestrator Monitors</span>
          </h3>

          <div className="space-y-6">
            {workflows.map(run => (
              <div key={run._id || run.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <h4 className="text-xs font-bold text-white">{run.name}</h4>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                    run.status === 'Running' ? 'bg-amber-500/10 text-amber-400 animate-pulse' : 'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    {run.status}
                  </span>
                </div>

                {/* Execution Flow visualization */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs overflow-x-auto pb-2">
                  {run.steps.map((step, idx) => (
                    <React.Fragment key={idx}>
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center space-x-2 shrink-0">
                        <Bot className="w-4 h-4 text-brand-400" />
                        <div>
                          <p className="font-bold text-slate-200">{step.agentName}</p>
                          <span className={`text-[8px] font-bold uppercase ${
                            step.status === 'Completed' ? 'text-emerald-400' : step.status === 'Running' ? 'text-amber-400 animate-pulse' : 'text-slate-500'
                          }`}>{step.status}</span>
                        </div>
                      </div>
                      {idx < run.steps.length - 1 && (
                        <CornerDownRight className="w-4 h-4 text-slate-650 text-slate-600 shrink-0 hidden sm:block" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Autonomous Recommendations Center */}
      <div className="glass-card p-6 rounded-3xl border border-slate-850 space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-2 border-b border-slate-850 pb-3">
          <Lightbulb className="w-4.5 h-4.5 text-brand-500" />
          <span>AI Recommendations Engine</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recommendations.map(rec => (
            <div key={rec._id || rec.id} className="p-5 bg-slate-950/40 border border-slate-850 rounded-2xl flex flex-col justify-between min-h-[160px]">
              <div>
                <span className="text-[8px] font-extrabold uppercase bg-brand-500/10 text-brand-400 px-2 py-0.5 rounded border border-brand-500/20">{rec.category}</span>
                <h4 className="text-xs font-bold text-white mt-2.5">{rec.title}</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{rec.details}</p>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-slate-850 mt-3 text-[9px] text-slate-500">
                <span>Impact: <b className="text-brand-400 font-bold uppercase">{rec.impact}</b></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AgentHubPage;
