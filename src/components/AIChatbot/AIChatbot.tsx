import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, LLMMode } from '../../types';
import { Bot, Send, User, Sparkles, RefreshCw, Cpu, BookOpen, AlertCircle } from 'lucide-react';

export const AIChatbot: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: `Hello Doctor! I am your **ESC Hypertensive Emergency AI Consultant**.\n\nI am trained on the **ESC Council on Hypertension Position Document on the Management of Hypertensive Emergencies**. You can ask me any clinical questions regarding:\n- Target BP reduction rates and timeframes\n- Differential diagnosis of acute HMOD\n- IV drug titration protocols (Labetalol, Nicardipine, Nitroprusside, etc.)\n- Contraindications and management in special states (pregnancy, stroke, aortic dissection, ACS)\n\nHow can I assist your clinical evaluation today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.6-flash'
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [modelMode, setModelMode] = useState<LLMMode>('gemini');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputPrompt.trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          modelMode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate response');
      }

      const botReply: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || 'gemini-3.6-flash'
      };

      setMessages(prev => [...prev, botReply]);
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorReply: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `⚠️ **Clinical Assistant Error:** ${err.message || 'Unable to connect to AI server. Please verify network status.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    'What is the target BP & timeline for acute aortic dissection vs ischemic stroke?',
    'How to differentiate hypertensive encephalopathy from ischemic stroke?',
    'Why is sodium nitroprusside contraindicated in pregnancy and acute coronary events?',
    'What is the definition of malignant hypertension and thrombotic microangiopathy (TMA)?'
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[700px] overflow-hidden">
      
      {/* Top Header & Model Switcher Bar */}
      <div className="bg-slate-900 px-6 py-4 text-white border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-xl text-white shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-base text-white">Clinical AI Assistant</h2>
            <p className="text-xs text-slate-400">ESC Hypertensive Emergency Evidence-Based Knowledge Base</p>
          </div>
        </div>

        {/* LLM Persona Mode Switcher */}
        <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => setModelMode('gemini')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              modelMode === 'gemini'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gemini Mode</span>
          </button>

          <button
            onClick={() => setModelMode('grok')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              modelMode === 'grok'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Grok Analyst</span>
          </button>

          <button
            onClick={() => setModelMode('claude')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              modelMode === 'claude'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Claude Reasoner</span>
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-blue-600 text-white shadow-xs'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div className={`max-w-[85%] space-y-1`}>
              <div className={`flex items-center space-x-2 text-[10px] text-slate-400 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}>
                <span>{msg.sender === 'user' ? 'You' : 'ESC AI Consultant'}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
                {msg.modelUsed && (
                  <span className="bg-slate-200 text-slate-700 font-mono px-1 rounded text-[9px]">
                    {msg.modelUsed}
                  </span>
                )}
              </div>

              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-tl-xs whitespace-pre-line'
                }`}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-3 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 w-fit">
            <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
            <span>Evaluating ESC guidelines and generating clinical answer...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Clinical Prompts Bar */}
      <div className="px-6 py-2 bg-slate-100/80 border-t border-slate-200/80 overflow-x-auto flex items-center space-x-2 text-xs shrink-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Suggested Questions:</span>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(qp)}
            className="bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] whitespace-nowrap transition-colors"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Box Bar */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask any question regarding diagnosis, BP lowering targets, or medication in hypertensive emergency..."
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />

          <button
            type="submit"
            disabled={!inputPrompt.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-3 rounded-xl transition-all shadow-xs flex items-center space-x-2"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
