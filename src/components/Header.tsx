import React from 'react';
import { Stethoscope, HeartPulse, Pill, Bot, Database, BookOpen } from 'lucide-react';

interface HeaderProps {
  activeTab: 'decision_tree' | 'medications' | 'ai_chat' | 'research';
  setActiveTab: (tab: 'decision_tree' | 'medications' | 'ai_chat' | 'research') => void;
  patientCount: number;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, patientCount }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs flex items-center justify-center">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg text-slate-800 tracking-tight leading-none">
                  HyperGuard <span className="font-normal text-slate-400">| Clinical Decision Support</span>
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200">
                  ESC Guidelines 2024
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Hypertensive Emergency Protocol & Research Engine</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab('decision_tree')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'decision_tree'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>1. Diagnosis Tree</span>
            </button>

            <button
              onClick={() => setActiveTab('medications')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'medications'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Pill className="w-4 h-4" />
              <span>2. Medication Guide</span>
            </button>

            <button
              onClick={() => setActiveTab('ai_chat')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'ai_chat'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Clinical Assistant</span>
            </button>

            <button
              onClick={() => setActiveTab('research')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'research'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>3. Research Portal</span>
              {patientCount > 0 && (
                <span className="ml-1 bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {patientCount}
                </span>
              )}
            </button>
          </nav>

          {/* ESC Reference Info */}
          <div className="hidden lg:flex items-center text-xs text-slate-600 space-x-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-medium text-slate-700">ESC Council on Hypertension</span>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="md:hidden flex space-x-1 py-2 overflow-x-auto border-t border-slate-200 text-xs">
          <button
            onClick={() => setActiveTab('decision_tree')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold ${
              activeTab === 'decision_tree' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-50'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Diagnosis Tree</span>
          </button>
          <button
            onClick={() => setActiveTab('medications')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold ${
              activeTab === 'medications' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-50'
            }`}
          >
            <Pill className="w-3.5 h-3.5" />
            <span>Medications</span>
          </button>
          <button
            onClick={() => setActiveTab('ai_chat')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold ${
              activeTab === 'ai_chat' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-50'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Assistant</span>
          </button>
          <button
            onClick={() => setActiveTab('research')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg whitespace-nowrap text-xs font-semibold ${
              activeTab === 'research' ? 'bg-blue-600 text-white' : 'text-slate-600 bg-slate-50'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Research ({patientCount})</span>
          </button>
        </div>

      </div>
    </header>
  );
};
