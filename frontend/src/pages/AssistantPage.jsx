import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  Trash2, 
  Download,
  Database,
  Terminal,
  LineChart,
  BarChart,
  PieChart,
  FileText,
  AlertTriangle,
  Lightbulb,
  CornerDownLeft
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart as ReBarChart, Bar, PieChart as RePieChart, Pie, Cell } from 'recharts';

const AssistantPage = () => {
  const { selectedDataset, showToast } = useApp();

  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
  
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  
  const [chatLoading, setChatLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    { text: "Show total sales by month", icon: LineChart },
    { text: "Which category has the highest growth?", icon: Lightbulb },
    { text: "Predict next month's revenue", icon: Sparkles },
    { text: "Find anomalies in this dataset", icon: AlertTriangle },
    { text: "Summarize this dataset", icon: Database }
  ];

  const colors = ['#6366f1', '#a855f7', '#10b981', '#f59e0b'];

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (activeConvo) {
      setMessages(activeConvo.messages || []);
    } else {
      setMessages([]);
    }
  }, [activeConvo]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, chatLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversations = async () => {
    try {
      setHistoryLoading(true);
      const res = await api.get('/ai/conversations');
      if (res.data.status === 'success') {
        setConversations(res.data.conversations);
        if (res.data.conversations.length > 0 && !activeConvo) {
          setActiveConvo(res.data.conversations[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;

    if (!textToSend) setInputMessage('');

    // Append user message locally
    const tempUserMsg = { sender: 'user', text };
    setMessages(prev => [...prev, tempUserMsg]);

    setChatLoading(true);
    try {
      const res = await api.post('/ai/chat', {
        conversationId: activeConvo?._id || activeConvo?.id,
        message: text,
        datasetId: selectedDataset?._id || selectedDataset?.id
      });

      if (res.data.status === 'success') {
        const updatedConvo = res.data.conversation;
        // Update active thread
        setActiveConvo(updatedConvo);
        setMessages(updatedConvo.messages);
        
        // Refresh sidebar
        await loadConversations();
      }
    } catch (err) {
      showToast('AI Response failed', 'error');
    } finally {
      setChatLoading(false);
    }
  };

  const handlePromptClick = (text) => {
    handleSend(text);
  };

  const handleNewChat = () => {
    setActiveConvo(null);
    setMessages([]);
    showToast('New conversation session started', 'success');
  };

  const downloadChatHistory = () => {
    if (messages.length === 0) return;
    const name = selectedDataset?.datasetName || 'copilot';
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(messages, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${name.toLowerCase().replace(/\s+/g, '_')}_chat_history.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Chat history exported', 'success');
  };

  // Dynamic Chart Renderer inside chat bubble
  const renderMessageChart = (chartType, chartData) => {
    if (!chartData || !chartType) return null;

    return (
      <div className="w-full h-52 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80 my-3">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'Line' ? (
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="chatColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
              <YAxis stroke="#64748b" fontSize={9} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 10 }} />
              <Area type="monotone" dataKey="value" stroke="#6366f1" fillOpacity={1} fill="url(#chatColor)" strokeWidth={2} />
            </AreaChart>
          ) : chartType === 'Bar' ? (
            <ReBarChart data={chartData}>
              <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
              <YAxis stroke="#64748b" fontSize={9} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 10 }} />
              <Bar dataKey="value" fill="#a855f7" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Bar>
            </ReBarChart>
          ) : (
            <RePieChart>
              <Pie data={chartData} dataKey="value" nameKey="name" cx="55%" cy="50%" outerRadius={50} label={{ fill: '#94a3b8', fontSize: 8 }}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 10 }} />
            </RePieChart>
          )}
        </ResponsiveContainer>
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-100px)] border border-slate-850 rounded-3xl overflow-hidden glass-panel max-w-6xl mx-auto shadow-2xl">
      {/* Sidebar Conversation List */}
      <div className="w-64 border-r border-slate-850 bg-slate-950/20 flex flex-col justify-between hidden md:flex">
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <button
            onClick={handleNewChat}
            className="w-full py-2.5 bg-brand-600/10 hover:bg-brand-600/20 text-brand-400 border border-brand-500/20 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <span>+ New Thread</span>
          </button>

          <div className="space-y-1.5 mt-4">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Conversation History</span>
            
            {historyLoading ? (
              <div className="space-y-2 animate-pulse pt-2">
                <div className="h-7 bg-slate-800 rounded-lg" />
                <div className="h-7 bg-slate-800 rounded-lg" />
              </div>
            ) : conversations.length > 0 ? (
              conversations.map(c => (
                <button
                  key={c._id || c.id}
                  onClick={() => setActiveConvo(c)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold truncate transition ${
                    activeConvo?._id === c._id ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:bg-slate-900/60'
                  }`}
                >
                  {c.title}
                </button>
              ))
            ) : (
              <p className="text-[10px] text-slate-600 py-3">No past chats.</p>
            )}
          </div>
        </div>
      </div>

      {/* Main chat window workspace */}
      <div className="flex-1 flex flex-col justify-between bg-slate-900/20">
        {/* Header bar controls */}
        <div className="px-5 py-3 border-b border-slate-850 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Bot className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
                <span>AI Copilot Assistant</span>
              </h2>
              {selectedDataset && (
                <p className="text-[9px] text-slate-400 font-mono">Workspace: {selectedDataset.datasetName}</p>
              )}
            </div>
          </div>

          {messages.length > 0 && (
            <button
              onClick={downloadChatHistory}
              className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition"
              title="Download Thread JSON"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && !chatLoading && (
            <div className="max-w-md mx-auto text-center space-y-6 py-8">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mx-auto animate-pulse">
                <Sparkles className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Ask anything about your data</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Query counts, trends, segment product categories, or request predicted forecasts using natural language prompts.
                </p>
              </div>

              {/* Suggestions Prompts */}
              <div className="grid grid-cols-1 gap-2 pt-2">
                {suggestedPrompts.map((p, idx) => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => handlePromptClick(p.text)}
                      className="w-full text-left px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-xs text-slate-300 font-medium transition flex items-center space-x-3"
                    >
                      <Icon className="w-4.5 h-4.5 text-brand-400 shrink-0" />
                      <span>{p.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Render Active messages logs */}
          {messages.map((m, idx) => {
            const isUser = m.sender === 'user';
            return (
              <div key={idx} className={`flex space-x-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${
                  isUser ? 'bg-brand-600 text-white' : 'bg-slate-800 border border-slate-700 text-brand-400'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4.5 h-4.5" />}
                </div>

                <div className={`p-4 rounded-3xl text-xs leading-relaxed space-y-2 ${
                  isUser ? 'bg-brand-650 bg-brand-600 text-white rounded-tr-none' : 'bg-slate-900 border border-slate-850 text-slate-200 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-line">{m.text}</p>
                  
                  {/* Inline recommended charts visual rendering */}
                  {m.chartData && renderMessageChart(m.chartType, m.chartData)}
                </div>
              </div>
            );
          })}

          {/* Typing Loading indicator */}
          {chatLoading && (
            <div className="flex space-x-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 text-brand-400 flex items-center justify-center">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div className="p-4 rounded-3xl bg-slate-900 border border-slate-850 text-slate-400 rounded-tl-none flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input box form */}
        <div className="p-4 border-t border-slate-850 bg-slate-950/20">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center relative"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask Copilot a data query... (e.g. show sales trend)"
              className="w-full pl-4 pr-12 py-3 bg-slate-900 border border-slate-850 rounded-2xl text-xs text-white focus:outline-none focus:border-brand-500 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || chatLoading}
              className="absolute right-2 top-2 p-1.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:hover:bg-brand-600 text-white rounded-xl transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssistantPage;
