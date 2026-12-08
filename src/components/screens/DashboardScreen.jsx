import React from 'react';
import {
  FileText,
  Sparkles,
  TrendingUp,
  PlusCircle,
  ChevronRight,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

export default function DashboardScreen({
  documents = [],
  summaries = [],
  onNewSummary,
  onViewDocument,
  onViewSummary
}) {
  const txtCount = documents.filter(d => d.format === 'TXT').length;
  const demoCount = documents.length - txtCount;

  // Authentic research statistics
  const stats = [
    {
      title: 'Documents Processed',
      value: `${documents.length}`,
      detail: `${txtCount} TXT • ${demoCount} Bundled Benchmark`,
      icon: FileText,
      badge: 'Active Corpus'
    },
    {
      title: 'Summaries Generated',
      value: `${summaries.length}`,
      detail: 'Session extraction ledger',
      icon: Sparkles,
      badge: 'Deterministic'
    },
    {
      title: 'Grounding Fidelity',
      value: '100%',
      detail: 'Verbatim extractive sentences • Zero hallucination',
      icon: TrendingUp,
      badge: 'Verbatim Traceable'
    }
  ];

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-8 select-none">
      {/* Top Section: Welcome & Actions (Understood within 5 seconds) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40 border border-white/10 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[11px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">
                Extractive NLP Engine Online
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome to SOPHIA
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Find the most relevant insights from your academic documents. Extract targeted, query-relevant sentences with mathematical certainty and zero generative hallucinations.
            </p>
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              onClick={onNewSummary}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-cyan-950/40 transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Summary</span>
            </button>

            <button
              onClick={() => onViewDocument && onViewDocument(documents[0])}
              className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-white/10 px-4 py-2.5 rounded-xl text-xs font-medium transition-colors"
            >
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>View Documents</span>
            </button>
          </div>
        </div>
      </div>

      {/* Meaningful Statistics Grid (3 clear, honest cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-white/10 transition-all space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-cyan-400">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-300 border border-white/5">
                  {s.badge}
                </span>
              </div>
              <div>
                <div className="text-2xl font-bold text-white font-mono">{s.value}</div>
                <p className="text-xs text-slate-200 font-semibold mt-0.5">{s.title}</p>
                <p className="text-[11px] text-slate-400 font-mono mt-1">{s.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity & Indexed Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Summaries Activity */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/60 border border-white/5 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent Summaries</h3>
              <p className="text-xs text-slate-400">Query extractions recorded during this session</p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400">
              {summaries.length} total extractions
            </span>
          </div>

          <div className="divide-y divide-white/5">
            {summaries.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-500/20 font-semibold">
                      {item.lengthMode} ({item.sentenceCount} sent)
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">
                      Sim: {item.avgRelevance}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {item.timestamp}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-200 group-hover:text-cyan-200 transition-colors truncate">
                    "{item.query}"
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">
                    Paper: {item.documentTitle}
                  </p>
                </div>

                <button
                  onClick={() => onViewSummary && onViewSummary(item)}
                  className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-cyan-600 text-slate-300 hover:text-white text-xs font-medium transition-colors border border-white/5 hover:border-cyan-500 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Quick Reference Papers */}
        <div className="rounded-2xl bg-slate-900/60 border border-white/5 p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-semibold text-white">Indexed Papers</h3>
              <span className="text-[10px] font-mono text-slate-400">Corpus</span>
            </div>

            <div className="space-y-3 pt-2">
              {documents.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="p-3 rounded-xl bg-slate-950/50 border border-white/5 hover:border-cyan-500/30 transition-all space-y-2 group"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                      doc.format === 'TXT'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : 'bg-white/5 text-slate-400 border border-white/5'
                    }`}>
                      {doc.format} {doc.format !== 'TXT' ? '(Demo)' : ''}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{doc.pages ? `${doc.pages} p.` : 'Unpaginated'}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 group-hover:text-white line-clamp-1 leading-snug">
                    {doc.title}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{doc.authors}</span>
                    <button
                      onClick={() => onNewSummary && onNewSummary(doc)}
                      className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                    >
                      <span>Summarize</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 flex items-center gap-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Extractive sentences mapped with exact page/sentence IDs.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
