import React, { useState } from 'react';
import {
  Palette,
  Sliders,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Save,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export default function SettingsScreen({ onSaveSettings }) {
  const [themeMode, setThemeMode] = useState('navy');
  const [compactDensity, setCompactDensity] = useState(false);
  const [defaultLength, setDefaultLength] = useState('Medium');
  const [defaultThreshold, setDefaultThreshold] = useState(0.15);
  const [defaultMmr, setDefaultMmr] = useState(0.30);
  const [defaultEvaluationMetric, setDefaultEvaluationMetric] = useState('rouge1');
  const [highlightMatches, setHighlightMatches] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setSaveSuccess(true);
    if (onSaveSettings) {
      onSaveSettings({
        defaultLength,
        defaultThreshold,
        defaultMmr,
        themeMode,
        compactDensity,
        defaultEvaluationMetric,
        highlightMatches
      });
    }
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Settings & Preferences</h1>
          <p className="text-xs text-slate-300 mt-1">
            Configure application appearance, default summarization parameters, and evaluation options.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-cyan-950/40 transition-all self-start sm:self-auto"
        >
          {saveSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Preferences Saved</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {/* GROUP 1: APPEARANCE */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Palette className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Appearance</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Theme Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'navy', label: 'Dark Navy (Linear)' },
                  { id: 'slate', label: 'Charcoal (Notion)' }
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeMode(t.id)}
                    className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all ${
                      themeMode === t.id
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                        : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Interface Density</label>
              <div className="flex items-center gap-3 p-2.5 bg-slate-950 rounded-xl border border-white/5">
                <input
                  type="checkbox"
                  id="compact-toggle"
                  checked={compactDensity}
                  onChange={(e) => setCompactDensity(e.target.checked)}
                  className="rounded accent-cyan-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="compact-toggle" className="text-xs text-slate-300 cursor-pointer">
                  Compact row spacing (optimized for dense academic reading)
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* GROUP 2: DEFAULT SUMMARY PREFERENCES */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 space-y-5">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Default Summary Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Default Summary Length */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Default Length Budget</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['Short', 'Medium', 'Detailed'].map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setDefaultLength(len)}
                    className={`py-2 px-1 rounded-lg text-xs font-medium border text-center transition-all ${
                      defaultLength === len
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                        : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>

            {/* Default Relevance Threshold */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Relevance Threshold (τ):</span>
                <span className="font-mono text-cyan-300 font-bold">{defaultThreshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.50"
                step="0.05"
                value={defaultThreshold}
                onChange={(e) => setDefaultThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-950 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                0.15 provides optimal precision for academic papers.
              </span>
            </div>

            {/* Default MMR Lambda */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">MMR Diversity Balance (λ):</span>
                <span className="font-mono text-cyan-300 font-bold">{defaultMmr.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.00"
                max="1.00"
                step="0.05"
                value={defaultMmr}
                onChange={(e) => setDefaultMmr(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-950 rounded-lg"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                0.30 balances query relevance against novelty.
              </span>
            </div>
          </div>
        </div>

        {/* GROUP 3: EVALUATION PREFERENCES */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Evaluation Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Primary Target Metric</label>
              <select
                value={defaultEvaluationMetric}
                onChange={(e) => setDefaultEvaluationMetric(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              >
                <option value="rouge1">ROUGE-1 (Unigram Overlap - Content Coverage)</option>
                <option value="rouge2">ROUGE-2 (Bigram Overlap - Phrasal Fidelity)</option>
                <option value="rougeL">ROUGE-L (Longest Common Subsequence - Flow)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-2">Visual Overlap Diff</label>
              <div className="flex items-center gap-3 p-2.5 bg-slate-950 rounded-xl border border-white/5">
                <input
                  type="checkbox"
                  id="highlight-toggle"
                  checked={highlightMatches}
                  onChange={(e) => setHighlightMatches(e.target.checked)}
                  className="rounded accent-cyan-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="highlight-toggle" className="text-xs text-slate-300 cursor-pointer">
                  Highlight matching lexical tokens in candidate summary view
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* GROUP 4: ABOUT SOPHIA */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">About SOPHIA</h2>
          </div>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white">SOPHIA</strong> (Smart Organized Processing and Human-centric Intelligent Analysis) is a deterministic query-focused extractive summarization platform engineered for academic and scientific publications.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">Engine Guarantee</span>
                <p className="text-slate-200 font-semibold text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>100% Verbatim Extractive</span>
                </p>
                <p className="text-[10px] text-slate-400">Zero generative hallucination</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">Algorithm</span>
                <p className="text-slate-200 font-semibold text-xs flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>TF-IDF & Greedy MMR</span>
                </p>
                <p className="text-[10px] text-slate-400">Deterministic cosine ranking</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 space-y-1">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">Release Version</span>
                <p className="text-slate-200 font-semibold text-xs font-mono">
                  v2.4.1 (Academic Edition)
                </p>
                <p className="text-[10px] text-slate-400">Phase 1 Presentation Build</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
