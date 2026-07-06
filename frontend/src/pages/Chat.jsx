import React, { useState, useRef, useEffect } from 'react';
import { api } from '../utils/api';
import { Bot, Send, User, Sparkles } from 'lucide-react';

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: "Hello! I am your SmartFinance AI Copilot. I pool insights from our Expense Tracking, Budget Planning, Savings Advisor, and Bill Reminder agents. Ask me anything about your current budget limits, savings milestones, or general cost-cutting tips!",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      sender: 'user',
      text: input,
      time: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const questionText = input;
    setInput('');
    setLoading(true);

    try {
      const data = await api.ai.askQuestion(questionText);
      setMessages(prev => [...prev, {
        sender: 'assistant',
        text: data.response,
        time: new Date()
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        sender: 'assistant',
        text: "Apologies, I encountered an error connecting to our agents. Please try again in a few moments.",
        time: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[75vh] max-w-4xl mx-auto rounded-2xl bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 shadow-lg overflow-hidden">
      
      {/* Chat header */}
      <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 pulse-animation">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-850 dark:text-slate-100">SmartFinance Advisor Group</h3>
            <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <Sparkles size={8} />
              <span>Multi-Agent Engine Active</span>
            </span>
          </div>
        </div>
      </div>

      {/* Message history */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => {
          const isAssistant = msg.sender === 'assistant';
          return (
            <div 
              key={idx} 
              className={`flex items-start gap-3.5 max-w-[85%] ${
                isAssistant ? 'mr-auto' : 'ml-auto flex-row-reverse'
              }`}
            >
              {/* Profile icon */}
              <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center shadow ${
                isAssistant 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-350'
              }`}>
                {isAssistant ? <Bot size={16} /> : <User size={16} />}
              </div>

              {/* Balloon */}
              <div className={`p-4 rounded-2xl text-xs leading-relaxed ${
                isAssistant 
                  ? 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-205 border border-slate-100/60 dark:border-slate-850' 
                  : 'bg-gradient-to-tr from-blue-600 to-indigo-650 text-white shadow shadow-blue-900/10'
              }`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <span className={`text-[8px] mt-1.5 block text-right ${
                  isAssistant ? 'text-slate-400' : 'text-blue-200'
                }`}>
                  {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3.5 max-w-[85%] mr-auto">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow">
              <Bot size={16} />
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100/60 dark:border-slate-850 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce duration-300" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input panel */}
      <form onSubmit={handleSend} className="p-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/20 flex gap-3">
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask a question (e.g. How can I save more? Explain next month's forecast...)"
          className="w-full px-4 py-2.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-blue-500 text-slate-800 dark:text-slate-200 shadow-sm"
        />
        <button 
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl shadow shadow-blue-500/10 transition shrink-0"
        >
          <Send size={16} />
        </button>
      </form>

    </div>
  );
}
