import React, { useState } from 'react';
import {
  History,
  Search,
  Copy,
  ExternalLink,
  Trash2
} from 'lucide-react';

export default function SummaryHistoryScreen({
  history = [],
  onViewSummary,
  onCopyText,
  onDeleteHistoryItem
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [lengthFilter, setLengthFilter] = useState('ALL');

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.query.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.documentTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLength = lengthFilter === 'ALL' || item.lengthMode === lengthFilter;
    return matchesSearch && matchesLength;
  });

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-6 select-none">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Summary History</h1>
        <p className="text-xs text-slate-300 mt-1">
          Review, open, or copy past query-focused extractive summaries.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search past queries or paper titles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs text-slate-400 font-mono">Length:</span>
          <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
            {['ALL', 'Short', 'Medium', 'Detailed'].map((len) => (
              <button
                key={len}
                onClick={() => setLengthFilter(len)}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  lengthFilter === len
                    ? 'bg-cyan-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {len}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Chronological List */}
      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-12 text-center">
          <History className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">No summary records found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Extract a new query-focused summary to start recording history entries in this session.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5 divide-y divide-white/5 overflow-hidden shadow-lg">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="p-4 sm:p-5 hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/40 text-cyan-300 border border-cyan-500/20 font-semibold">
                    {item.lengthMode} ({item.sentenceCount} sent)
                  </span>

                  <span className="text-[10px] font-mono text-emerald-400">
                    Relevance: {item.avgRelevance}
                  </span>

                  <span className="text-[10px] text-slate-500 font-mono">
                    {item.timestamp}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors">
                  "{item.query}"
                </h3>

                <p className="text-xs text-slate-400 truncate">
                  Source: <span className="text-slate-300 font-medium">{item.documentTitle}</span>
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                <button
                  onClick={() => onViewSummary && onViewSummary(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/15 hover:bg-cyan-600 text-cyan-300 hover:text-white text-xs font-medium transition-colors border border-cyan-500/20"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Summary</span>
                </button>

                <button
                  onClick={() => onCopyText && onCopyText(`Query: ${item.query}\nDocument: ${item.documentTitle}\nSummary: ${item.sentences ? item.sentences.join(' ') : ''}`)}
                  className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="Copy summary text"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {onDeleteHistoryItem && (
                  <button
                    onClick={() => onDeleteHistoryItem(item.id)}
                    className="p-2 rounded-lg bg-slate-800/40 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Remove from history"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
