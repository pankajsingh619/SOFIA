import React, { useState } from 'react';
import {
  Search,
  PlusCircle,
  Trash2,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';

export default function DocumentLibraryScreen({
  documents = [],
  onOpenDocument,
  onCreateSummary,
  onDeleteDocument
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [docToDelete, setDocToDelete] = useState(null);

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.authors && doc.authors.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFormat = formatFilter === 'ALL' || doc.format === formatFilter;
    return matchesSearch && matchesFormat;
  });

  const confirmDelete = () => {
    if (docToDelete && onDeleteDocument) {
      onDeleteDocument(docToDelete.id);
      setDocToDelete(null);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-6 select-none">
      {/* Header and Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Academic Documents</h1>
          <p className="text-xs text-slate-300 mt-1">
            Indexed publications and uploaded manuscripts available for query-directed extractive summarization.
          </p>
        </div>

        <button
          onClick={() => onCreateSummary && onCreateSummary()}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-cyan-950/40 transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Document</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 sm:p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search paper titles or authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950/80 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="text-xs text-slate-400 font-mono">Format:</span>
          <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
            {['ALL', 'TXT', 'PDF', 'DOCX'].map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormatFilter(fmt)}
                className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  formatFilter === fmt
                    ? 'bg-cyan-600 text-white font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Document List (Linear/Notion Inspired) */}
      {filteredDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-12 text-center">
          <FolderOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white">No documents found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or file format filter to locate indexed research documents.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-slate-900/60 border border-white/5 divide-y divide-white/5 overflow-hidden shadow-lg">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className="p-4 sm:p-5 hover:bg-white/[0.02] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
                      doc.format === 'TXT'
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20'
                    }`}
                  >
                    {doc.format} {doc.format !== 'TXT' ? '(Demo)' : ''}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>{doc.status || 'Ready'}</span>
                  </span>

                  <span className="text-[10px] text-slate-500 font-mono">
                    Added: {doc.uploadDate || 'Session'}
                  </span>

                  {doc.pages && (
                    <span className="text-[10px] text-slate-500 font-mono">
                      • {doc.pages} pages
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-semibold text-white group-hover:text-cyan-200 transition-colors truncate">
                  {doc.title}
                </h3>

                <p className="text-xs text-slate-400 truncate">
                  {doc.authors || 'Academic Author'}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                <button
                  onClick={() => onCreateSummary && onCreateSummary(doc)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/15 hover:bg-cyan-600 text-cyan-300 hover:text-white text-xs font-medium transition-colors border border-cyan-500/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Summarize</span>
                </button>

                <button
                  onClick={() => onOpenDocument && onOpenDocument(doc)}
                  className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                  title="Open in Summarizer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                {onDeleteDocument && (
                  <button
                    onClick={() => setDocToDelete(doc)}
                    className="p-2 rounded-lg bg-slate-800/40 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                    title="Delete document"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {docToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Remove Document</h3>
                <p className="text-xs text-slate-400">This action will remove the document from your local corpus</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-white/5">
              Are you sure you want to remove <span className="font-semibold text-white">"{docToDelete.title}"</span>?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-950/50"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
