import React from 'react';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  History,
  BarChart3,
  Settings,
  ExternalLink,
  Cpu,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

export default function Sidebar({
  activeScreen,
  setActiveScreen,
  documentCount,
  historyCount,
  isCollapsed = false,
  setIsCollapsed,
  isMobileOpen = false,
  setIsMobileOpen
}) {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'new-summary',
      label: 'New Summary',
      icon: PlusCircle,
      highlight: true
    },
    {
      id: 'documents',
      label: 'Documents',
      icon: FileText,
      badge: documentCount || 5
    },
    {
      id: 'history',
      label: 'Summary History',
      icon: History,
      badge: historyCount || 4
    },
    {
      id: 'evaluation',
      label: 'Evaluation',
      icon: BarChart3,
      badge: 'Benchmark'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      badge: null
    }
  ];

  const handleNavClick = (id) => {
    setActiveScreen(id);
    if (setIsMobileOpen) setIsMobileOpen(false);
  };

  const sidebarContent = (
    <aside
      className={`${
        isCollapsed ? 'w-16' : 'w-64'
      } bg-[#0A0E17] border-r border-white/5 flex flex-col justify-between shrink-0 select-none h-screen sticky top-0 transition-all duration-200 z-40`}
    >
      <div>
        {/* Brand Header */}
        <div className={`p-4 border-b border-white/5 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
            onClick={() => handleNavClick('dashboard')}
            title="SOPHIA Research Summarizer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-600/30 to-blue-600/30 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shadow-md shadow-cyan-950/40 shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                <circle cx="12" cy="7" r="1.5" fill="#38BDF8"/>
                <circle cx="7" cy="11" r="1.2" fill="#22D3EE"/>
                <circle cx="17" cy="11" r="1.2" fill="#22D3EE"/>
                <path d="M7 11l5-4 5 4" stroke="#38BDF8" strokeWidth="1" strokeDasharray="1 1"/>
              </svg>
            </div>
            {!isCollapsed && (
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold tracking-wider text-white text-base font-mono">SOPHIA</span>
                  <span className="text-[9px] uppercase font-semibold tracking-wider px-1.5 py-0.2 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                    NLP
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium truncate">Academic Summarizer</p>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          {setIsMobileOpen && (
            <button
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <div className="px-2.5 py-4 space-y-1">
          {!isCollapsed && (
            <div className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-400 uppercase font-mono">
              Workspace
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            const isHighlight = item.highlight;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-lg text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-cyan-500/15 text-white border border-cyan-500/30 shadow-sm shadow-cyan-950/30'
                    : isHighlight
                    ? 'bg-blue-600/10 hover:bg-blue-600/20 text-cyan-300 border border-cyan-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : isHighlight ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!isCollapsed && <span className="tracking-wide truncate">{item.label}</span>}
                </div>

                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                      typeof item.badge === 'string'
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                        : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Architecture Guarantee Status Box */}
        {!isCollapsed && (
          <div className="px-3.5 py-3 mx-2.5 mt-3 rounded-xl bg-slate-900/60 border border-white/5">
            <div className="flex items-center gap-2 mb-1">
              <Cpu className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-[10px] font-semibold text-slate-200 uppercase tracking-wider font-mono">
                100% Extractive
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Deterministic TF-IDF & Cosine Similarity. Zero LLM hallucinations.
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>MMR Diversity (λ=0.30)</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Area with Collapse Toggle */}
      <div className="p-2.5 border-t border-white/5 space-y-1.5">
        <button
          onClick={() => handleNavClick('landing')}
          title="Return to Presentation Landing Page"
          className={`w-full flex items-center ${
            isCollapsed ? 'justify-center' : 'justify-between'
          } px-2.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors border border-transparent`}
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            {!isCollapsed && <span>Landing Page</span>}
          </span>
          {!isCollapsed && <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
        </button>

        {setIsCollapsed && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="w-full hidden md:flex items-center justify-center p-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors border border-transparent"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}

        {!isCollapsed && (
          <div className="px-2.5 py-1.5 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>v2.4.1 (Academic)</span>
            <span className="text-cyan-400/80">NLP Lab</span>
          </div>
        )}
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:block">{sidebarContent}</div>

      {/* Mobile Drawer Backdrop & Modal */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          ></div>
          <div className="relative z-50">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
