import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  FileCheck2,
  Cpu,
  Target,
  Search,
  Lock,
  ChevronRight,
  Layers,
  Scale
} from 'lucide-react';

export default function LandingScreen({ onGetStarted }) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('elena.vance@stanford.edu');
  const [loginPass, setLoginPass] = useState('••••••••••••');

  const features = [
    {
      icon: Target,
      title: 'Query-Focused Summaries',
      description: 'Filter out hundreds of irrelevant background paragraphs. Receive precise extractive sentences explicitly answering your research question.',
      color: 'from-violet-500/20 to-violet-600/5',
      border: 'border-violet-500/30',
      iconColor: 'text-violet-400'
    },
    {
      icon: FileCheck2,
      title: 'Academic Document Support',
      description: 'Seamless ingestion for multi-page PDF, DOCX, and TXT papers. Maintains sentence boundaries, scientific notation, and section hierarchies.',
      color: 'from-blue-500/20 to-blue-600/5',
      border: 'border-blue-500/30',
      iconColor: 'text-blue-400'
    },
    {
      icon: Layers,
      title: '100% Source Traceability',
      description: 'Every extracted summary sentence is directly cited with page numbers and sentence tokens [S#], linking seamlessly back to the source text.',
      color: 'from-emerald-500/20 to-emerald-600/5',
      border: 'border-emerald-500/30',
      iconColor: 'text-emerald-400'
    },
    {
      icon: Cpu,
      title: 'Intelligent Sentence Ranking',
      description: 'Powered by TF-IDF vectorization and cosine similarity with MMR diversity penalties. Verbatim extractive output without generative hallucinations.',
      color: 'from-amber-500/20 to-amber-600/5',
      border: 'border-amber-500/30',
      iconColor: 'text-amber-400'
    }
  ];

  return (
    <div className="min-h-screen bg-[#070A11] text-slate-100 flex flex-col justify-between selection:bg-violet-500/30">
      {/* Top Navbar */}
      <nav className="border-b border-white/5 backdrop-blur-md bg-[#070A11]/80 sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600/40 to-blue-600/40 border border-violet-500/40 flex items-center justify-center text-violet-300 shadow-lg shadow-violet-950/40">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                <circle cx="12" cy="7" r="1.5" fill="#38BDF8"/>
                <circle cx="7" cy="11" r="1.2" fill="#A78BFA"/>
                <circle cx="17" cy="11" r="1.2" fill="#A78BFA"/>
              </svg>
            </div>
            <div>
              <span className="font-bold tracking-wider text-white text-lg font-mono">SOPHIA</span>
              <span className="hidden sm:inline-block ml-2 text-[11px] text-slate-400">
                Smart Organized Processing & Intelligent Analysis
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowLoginModal(true)}
              className="text-xs font-medium text-slate-300 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-lg shadow-violet-950/50 transition-all hover:scale-[1.02]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-6 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-violet-600/10 blur-[130px] rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/3 -translate-x-1/2 w-[400px] h-[250px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-medium mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Extractive Academic NLP • Zero Generative Hallucinations</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
            Turn complex research into <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">focused insights</span>.
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            SOPHIA allows researchers to query dense academic literature and receive concise, extractive summaries with verbatim source sentence traceability and mathematical relevance ranking.
          </p>

          <p className="mt-2 text-xs font-mono text-slate-400 tracking-wider uppercase">
            Research smarter. Understand deeper.
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-xl shadow-violet-950/60 transition-all hover:scale-[1.03]"
            >
              <span>Launch Research Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowLoginModal(true)}
              className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-white/10 px-6 py-3 rounded-xl text-sm font-medium transition-all"
            >
              <Lock className="w-4 h-4 text-slate-400" />
              <span>Researcher Sign In</span>
            </button>
          </div>

          {/* Hero Illustration: Document-to-Summary Extractive Workflow */}
          <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-blue-500 to-emerald-500"></div>

            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
                <span className="ml-2 text-xs font-mono text-slate-400">sophia-nlp-pipeline // academic_query_flow</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                TF-IDF + Cosine Similarity
              </span>
            </div>

            {/* Workflow Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
              {/* Step 1: Document */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-white/5 text-left">
                <div className="flex items-center gap-2 text-violet-400 text-xs font-semibold mb-1">
                  <BookOpen className="w-4 h-4" />
                  <span>1. Ingestion</span>
                </div>
                <p className="text-xs font-semibold text-slate-200">Academic Paper</p>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">PDF, DOCX, TXT</p>
                <div className="mt-2 text-[10px] text-slate-400 bg-black/30 p-1.5 rounded">
                  48 sentences tokenized
                </div>
              </div>

              <div className="hidden md:flex justify-center text-slate-400 font-mono text-xs">→</div>

              {/* Step 2: Query Vector */}
              <div className="p-4 rounded-xl bg-slate-800/60 border border-violet-500/20 text-left">
                <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold mb-1">
                  <Search className="w-4 h-4" />
                  <span>2. User Query</span>
                </div>
                <p className="text-xs font-semibold text-slate-200">Research Focus</p>
                <p className="text-[11px] text-slate-400 mt-1 truncate font-mono">"AI in healthcare..."</p>
                <div className="mt-2 text-[10px] text-blue-300 bg-blue-950/30 p-1.5 rounded border border-blue-500/20">
                  TF-IDF Query Vector V(Q)
                </div>
              </div>

              <div className="hidden md:flex justify-center text-slate-400 font-mono text-xs">→</div>

              {/* Step 3: Cosine Similarity & Extractive Selection */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-violet-950/40 to-slate-800/60 border border-violet-500/30 text-left shadow-lg">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
                  <Scale className="w-4 h-4" />
                  <span>3. Extractive Summary</span>
                </div>
                <p className="text-xs font-semibold text-white">Top-Ranked Sentences</p>
                <div className="mt-2 space-y-1">
                  <div className="text-[10px] font-mono text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 flex justify-between">
                    <span>[S8] sim: 0.94</span>
                    <span className="text-slate-400">p.2</span>
                  </div>
                  <div className="text-[10px] font-mono text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 flex justify-between">
                    <span>[S14] sim: 0.89</span>
                    <span className="text-slate-400">p.3</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Demo Quote */}
            <div className="mt-6 p-4 rounded-xl bg-slate-950/70 border border-white/5 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                <span className="text-violet-400 font-semibold">Live Pipeline Guarantee:</span> All summary sentences are strictly verbatim extracts from the original publication. References and sentence IDs are preserved for 100% auditability.
              </div>
              <button
                onClick={onGetStarted}
                className="shrink-0 text-xs font-medium text-violet-300 hover:text-white flex items-center gap-1 group"
              >
                <span>Test with sample paper</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 px-6 border-t border-white/5 bg-[#090D18]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Engineered specifically for academic literature
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-2 max-w-xl mx-auto">
              Built on mathematical NLP fundamentals instead of opaque black-box prompt engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className={`p-6 rounded-2xl bg-gradient-to-b ${f.color} border ${f.border} transition-all hover:translate-y-[-2px]`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${f.iconColor} mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-white tracking-wide">{f.title}</h3>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-xs text-slate-400 font-mono">
        <p>SOPHIA — Smart Organized Processing and Human-centric Intelligent Analysis • Academic NLP Suite v2.4</p>
      </footer>

      {/* Login / Auth Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-white/10 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Researcher Sign In</h3>
                <p className="text-xs text-slate-400">Access your saved documents and summaries</p>
              </div>
            </div>

            <div className="space-y-4 my-6">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Academic Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-slate-900/80 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">Password</label>
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full bg-slate-900/80 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-violet-950/30 border border-violet-500/20 text-[11px] text-violet-300">
                <span className="font-semibold">Demo Account:</span> Pre-loaded with Dr. Elena Vance (Stanford NLP Biomedical Lab).
              </div>
            </div>

            <button
              onClick={() => {
                setShowLoginModal(false);
                onGetStarted();
              }}
              className="w-full bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white py-2.5 rounded-lg text-xs font-semibold shadow-lg shadow-violet-950/50 transition-all"
            >
              Sign In to Workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
