import React, { useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  ShieldCheck,
  Plus,
  Command,
  Menu
} from 'lucide-react';

export default function Header({
  activeScreen,
  setActiveScreen,
  activeDocument,
  onQuickSearch,
  onToggleMobileMenu
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const notifications = [
    {
      id: 1,
      title: 'TF-IDF Matrix Indexed',
      desc: 'Extracted 48 sentences and 1,280 terms from healthcare corpus',
      time: '12 min ago',
      read: false
    },
    {
      id: 2,
      title: 'ROUGE Evaluation Verified',
      desc: 'ROUGE-L LCS dynamic programming verified with zero truncation',
      time: '1 hour ago',
      read: false
    },
    {
      id: 3,
      title: 'Active Research Corpus Ready',
      desc: 'Ready for deterministic query-focused extractive summarization',
      time: '3 hours ago',
      read: true
    }
  ];

  const getScreenTitle = () => {
    switch (activeScreen) {
      case 'dashboard': return 'Overview';
      case 'documents': return 'Document Library';
      case 'new-summary': return 'New Summary';
      case 'results': return 'Extractive Summary';
      case 'history': return 'Summary History';
      case 'evaluation': return 'Evaluation & Benchmarks';
      case 'settings': return 'Settings & Preferences';
      default: return 'SOPHIA Research Workspace';
    }
  };

  const shortcuts = [
    { key: 'Ctrl + Enter', desc: 'Execute query-focused summarization' },
    { key: '1 / 2 / 3', desc: 'Switch length budget (Short / Medium / Detailed)' },
    { key: 'Ctrl + K', desc: 'Focus global search input' },
    { key: 'Esc', desc: 'Dismiss active dialog or modal' }
  ];

  return (
    <header className="h-16 bg-[#070A11]/90 backdrop-blur-md border-b border-white/5 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Left: Mobile Menu Trigger & Active Screen Title */}
      <div className="flex items-center gap-3">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-white tracking-wide">
              {getScreenTitle()}
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              Cosine Similarity & MMR Engine
            </span>
          </div>
          {activeDocument && (
            <p className="text-[11px] text-slate-400 truncate max-w-sm sm:max-w-md hidden sm:block">
              Active: <span className="text-slate-300">{activeDocument.title}</span>
            </p>
          )}
        </div>
      </div>

      {/* Right: Search, Notifications, User Profile & CTA */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search Input */}
        <div className="relative hidden lg:block w-56 xl:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search documents..."
            onChange={(e) => onQuickSearch && onQuickSearch(e.target.value)}
            className="w-full bg-slate-900/60 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />
        </div>

        {/* Keyboard Shortcuts Trigger */}
        <button
          onClick={() => setShowShortcutsModal(true)}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors hidden sm:block"
          title="Keyboard Shortcuts Guide"
        >
          <Command className="w-4 h-4" />
        </button>

        {/* New Summary Quick Button */}
        {activeScreen !== 'new-summary' && (
          <button
            onClick={() => setActiveScreen('new-summary')}
            className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all shadow-md shadow-cyan-950/40"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Summary</span>
          </button>
        )}

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 border border-transparent hover:border-white/5 relative transition-colors"
            title="System Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 ring-2 ring-[#070A11]"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-white/10 rounded-xl shadow-2xl py-2 z-50">
              <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <span className="text-xs font-semibold text-white">NLP Activity Notifications</span>
                <span className="text-[10px] text-cyan-400 hover:underline cursor-pointer">Mark read</span>
              </div>
              <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-white/5 transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-slate-200">{n.title}</p>
                      <span className="text-[10px] text-slate-400 shrink-0">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 pl-2 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-white/10 transition-colors"
          >
            <div className="w-7 h-7 rounded-md bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-white text-xs font-semibold shadow-inner font-mono">
              SP
            </div>
            <div className="hidden sm:block text-left text-xs leading-none pr-1">
              <p className="font-semibold text-slate-200">Researcher</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Academic Session</p>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0F172A] border border-white/10 rounded-xl shadow-2xl py-2 z-50">
              <div className="px-4 py-2 border-b border-white/5">
                <p className="text-xs font-semibold text-white">Academic Researcher</p>
                <p className="text-[11px] text-slate-400 font-mono">researcher@institution.edu</p>
                <div className="mt-1 flex items-center gap-1.5 text-[10px] text-emerald-400">
                  <ShieldCheck className="w-3 h-3" />
                  <span>SOPHIA Extractive NLP Engine Active</span>
                </div>
              </div>
              <div className="py-1">
                <button
                  onClick={() => { setActiveScreen('settings'); setShowProfile(false); }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Researcher Profile & Preferences
                </button>
                <button
                  onClick={() => { setActiveScreen('settings'); setShowProfile(false); }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  NLP Engine Configuration
                </button>
                <button
                  onClick={() => { setActiveScreen('landing'); setShowProfile(false); }}
                  className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  Sign Out to Landing
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Keyboard Shortcuts Guide Modal */}
      {showShortcutsModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Command className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Keyboard Navigation Shortcuts</h3>
              </div>
              <button onClick={() => setShowShortcutsModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-2.5">
              {shortcuts.map((sc, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-white/5 text-xs">
                  <span className="text-slate-300">{sc.desc}</span>
                  <kbd className="px-2 py-0.5 rounded bg-white/10 font-mono text-[11px] text-cyan-300 border border-white/10">
                    {sc.key}
                  </kbd>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <span className="text-[10px] text-slate-400 font-mono">
                Press Esc or click close to dismiss
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
