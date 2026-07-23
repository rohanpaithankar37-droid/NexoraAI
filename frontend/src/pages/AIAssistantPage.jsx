import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { aiAPI } from '../services/api';
import { 
  Bot, 
  Send, 
  Sparkles, 
  User, 
  HelpCircle,
  BrainCircuit
} from 'lucide-react';

const AIAssistantPage = () => {
  const { selectedDataset, showToast } = useApp();
  const [inputQuestion, setInputQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: `Hello! I am your NexoraAI Data Assistant. I have analyzed your active dataset (${selectedDataset ? selectedDataset.fileName : 'sales_data.csv'}). Ask me anything about revenue trends, top categories, anomalies, or sales predictions!`,
      source: 'NexoraAI Engine'
    }
  ]);
  const [thinking, setThinking] = useState(false);

  const sampleQuestions = [
    "Why did sales decrease?",
    "Which product is most profitable?",
    "Predict next month's revenue",
    "What strategic improvements do you suggest?"
  ];

  const handleSend = async (qText) => {
    const question = qText || inputQuestion;
    if (!question.trim()) return;

    // Add User Message
    const userMsg = { sender: 'user', text: question };
    setChatHistory(prev => [...prev, userMsg]);
    setInputQuestion('');
    setThinking(true);

    try {
      const edaContext = selectedDataset?.edaData || {};
      const res = await aiAPI.chat({
        question,
        datasetContext: edaContext
      });

      const aiMsg = {
        sender: 'ai',
        text: res.data.answer,
        source: res.data.source || 'NexoraAI AI Engine'
      };
      setChatHistory(prev => [...prev, aiMsg]);
      showToast('LLM Response Generated', 'success');
    } catch (err) {
      showToast('Failed to reach AI Assistant', 'error');
    } finally {
      setThinking(false);
    }
  };

  const renderMessageText = (text) => {
    return text.split('\n').map((line, idx) => {
      // Parse bold text
      let lineText = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(lineText)) !== null) {
        parts.push(lineText.substring(lastIndex, match.index));
        parts.push(<strong key={match.index} className="text-white font-bold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      parts.push(lineText.substring(lastIndex));
      
      // Parse bullet points
      if (lineText.startsWith('* ') || lineText.startsWith('• ') || lineText.startsWith('- ')) {
        return (
          <li key={idx} className="list-disc list-inside ml-2 my-1 text-slate-300">
            {parts.length > 1 ? parts : lineText.substring(2)}
          </li>
        );
      }
      
      // Parse headers
      if (lineText.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-xs font-extrabold text-indigo-400 mt-4 mb-2 uppercase tracking-wide">
            {parts.length > 1 ? parts : lineText.substring(4)}
          </h4>
        );
      }
      if (lineText.startsWith('## ') || lineText.startsWith('# ')) {
        return (
          <h3 key={idx} className="text-sm font-extrabold text-white mt-5 mb-2.5">
            {parts.length > 1 ? parts : lineText.substring(3)}
          </h3>
        );
      }
      
      return (
        <p key={idx} className="my-1.5 min-h-[1em]">
          {parts.length > 1 ? parts : lineText}
        </p>
      );
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">LLM-Powered AI Business Assistant</h1>
            <p className="text-xs text-slate-400">Context-aware natural language dataset analysis</p>
          </div>
        </div>
      </div>

      {/* Chat Messages Window */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs ${
              msg.sender === 'user' ? 'bg-indigo-600' : 'bg-gradient-to-tr from-purple-600 to-indigo-600'
            }`}>
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-indigo-600 text-white rounded-tr-none'
                : 'glass-card border border-slate-800 text-slate-200 rounded-tl-none'
            }`}>
              <div>{renderMessageText(msg.text)}</div>
              {msg.source && (
                <span className="block mt-3 pt-2 border-t border-slate-800/40 text-[9px] text-slate-400 font-semibold uppercase tracking-wider">
                  Source: {msg.source}
                </span>
              )}
            </div>
          </div>
        ))}

        {thinking && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white">
              <Bot className="w-4 h-4" />
            </div>
            <div className="glass-card p-4 rounded-2xl rounded-tl-none border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
              <span>Analyzing dataset context & generating response...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Questions */}
      <div className="flex flex-wrap gap-2 pt-2">
        {sampleQuestions.map((sq, i) => (
          <button
            key={i}
            onClick={() => handleSend(sq)}
            className="text-[11px] font-medium text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20 transition"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="glass-card p-3 rounded-2xl border border-slate-800 flex items-center space-x-3">
        <input
          type="text"
          value={inputQuestion}
          onChange={(e) => setInputQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question about your business dataset..."
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 px-3 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={thinking}
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default AIAssistantPage;
