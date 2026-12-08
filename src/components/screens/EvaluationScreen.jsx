import React, { useState, useMemo } from 'react';
import {
  Check,
  Edit3,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { EVALUATION_BENCHMARK_DATA, HUMAN_REFERENCE_SUMMARIES } from '../../data/mockData';
import { calculateRougeMetrics } from '../../services/nlpEngine';

export default function EvaluationScreen({ summaryResult, document, query }) {
  const [showCustomEvaluator, setShowCustomEvaluator] = useState(false);
  const [customRefInput, setCustomRefInput] = useState('');
  const [showBenchmarkTable, setShowBenchmarkTable] = useState(false);

  const { queryBenchmarks } = EVALUATION_BENCHMARK_DATA;

  // 1. Verify exact document ID matching
  const docMatchingReferences = useMemo(() => {
    if (!document?.id) return [];
    return HUMAN_REFERENCE_SUMMARIES.filter(ref => ref.docId === document.id);
  }, [document]);

  // 2. Explicit Benchmark Mapping: require exact query match or explicit mapping
  const exactBenchmarkReferences = useMemo(() => {
    if (!query || docMatchingReferences.length === 0) return [];
    const qNorm = query.toLowerCase().trim();
    return docMatchingReferences.filter(ref => ref.query.toLowerCase().trim() === qNorm);
  }, [docMatchingReferences, query]);

  const isExactQueryMatch = exactBenchmarkReferences.length > 0;
  const availableReferences = isExactQueryMatch
    ? exactBenchmarkReferences
    : docMatchingReferences;

  const [selectedRefId, setSelectedRefId] = useState(availableReferences[0]?.id || null);

  const currentRef = useMemo(() => {
    if (availableReferences.length === 0) return null;
    const found = availableReferences.find(r => r.id === selectedRefId);
    return found || availableReferences[0];
  }, [availableReferences, selectedRefId]);

  const hasMatchingPreloadedRef = currentRef !== null && currentRef.docId === document?.id;
  const hasCustomRef = showCustomEvaluator && customRefInput.trim().length > 0;
  const hasValidReference = hasCustomRef || (hasMatchingPreloadedRef && (isExactQueryMatch || selectedRefId !== null));

  // Candidate summary extracted by SOPHIA
  const candidateSummary = (summaryResult?.summarySentences || [])
    .map(sentence => sentence.text)
    .join(' ');
  const hasCandidate = candidateSummary.trim().length > 0;

  const textToCompare = hasCustomRef
    ? customRefInput.trim()
    : hasMatchingPreloadedRef
    ? currentRef.referenceText
    : '';

  const liveRouge = useMemo(() => {
    if (!hasCandidate || !hasValidReference || !textToCompare) {
      const tokenCount = candidateSummary ? candidateSummary.split(/\s+/).filter(Boolean).length : 0;
      return {
        rouge1: { precision: 0, recall: 0, f1: 0, overlap: 0, candidateTokens: tokenCount, referenceTokens: 0 },
        rouge2: { precision: 0, recall: 0, f1: 0, overlap: 0, candidateTokens: 0, referenceTokens: 0 },
        rougeL: { precision: 0, recall: 0, f1: 0, lcsLength: 0 },
        matchingUnigrams: [],
        matchingBigrams: []
      };
    }
    return calculateRougeMetrics(candidateSummary, textToCompare);
  }, [candidateSummary, textToCompare, hasCandidate, hasValidReference]);

  const matchingSet = new Set(liveRouge.matchingUnigrams || []);
  const renderHighlightedCandidate = () => {
    const words = candidateSummary.split(/(\s+)/);
    return words.map((w, idx) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      const isMatched = clean.length > 2 && matchingSet.has(clean);
      if (isMatched) {
        return (
          <span key={idx} className="bg-emerald-500/20 text-emerald-200 px-1 py-0.5 rounded font-medium border-b border-emerald-400/50">
            {w}
          </span>
        );
      }
      return <span key={idx}>{w}</span>;
    });
  };

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-8 select-none">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
              Quantitative Evaluation & Benchmarking
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Extractive Summarization Evaluation
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Evaluate candidate summaries against gold-standard references using standard ROUGE metrics with verified sequence alignment.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-900/80 border border-white/10 px-3 py-1.5 rounded-xl text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="text-slate-300">Deterministic ROUGE Pipeline</span>
        </div>
      </div>

      {/* THREE CLEARLY SEPARATED AREAS */}
      <div className="space-y-6">
        {/* AREA 1 & AREA 2: SIDE-BY-SIDE SUMMARY COMPARISON */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AREA 1: GENERATED SUMMARY */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">1</span>
                  <h2 className="text-sm font-semibold text-white">Generated Summary</h2>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold">
                  SOPHIA Candidate
                </span>
              </div>

              {hasCandidate ? (
                <div className="p-4 rounded-xl bg-slate-950/70 border border-white/5 space-y-2">
                  <p className="text-slate-200 leading-relaxed font-sans text-xs">
                    "{renderHighlightedCandidate()}"
                  </p>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-950/40 border border-dashed border-white/10 text-center text-xs text-slate-400">
                  <p>No summary has been generated yet.</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Run an extractive summary from the New Summary screen to evaluate its lexical overlap here.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Extracted Sentences: {summaryResult?.summarySentences?.length || 0}</span>
              <span>Candidate Tokens: {liveRouge.rouge1.candidateTokens} words</span>
            </div>
          </div>

          {/* AREA 2: REFERENCE SUMMARY */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">2</span>
                  <h2 className="text-sm font-semibold text-white">Reference Summary</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCustomEvaluator(!showCustomEvaluator)}
                  className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{showCustomEvaluator ? 'Use Pre-loaded References' : 'Paste Custom Reference'}</span>
                </button>
              </div>

              {/* Custom Input vs Pre-loaded Reference */}
              {showCustomEvaluator ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300 text-[11px]">User-Provided Reference:</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      Unverified User Input
                    </span>
                  </div>
                  <textarea
                    rows={4}
                    value={customRefInput}
                    onChange={(e) => setCustomRefInput(e.target.value)}
                    placeholder="Paste reference gold-standard summary text here to compute live ROUGE metrics..."
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 font-mono leading-relaxed"
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  {availableReferences.length > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">Benchmark Reference:</span>
                      <select
                        value={currentRef?.id || ''}
                        onChange={(e) => setSelectedRefId(e.target.value)}
                        className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                      >
                        {availableReferences.map(ref => (
                          <option key={ref.id} value={ref.id}>
                            {ref.expertAnnotator} (Synthetic Demo)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-slate-950/70 border border-white/5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                        <Check className="w-3 h-3" />
                        <span>Synthetic Demonstration Reference</span>
                      </span>
                      <span className="text-slate-400">Pedagogical Baseline</span>
                    </div>
                    <p className="text-slate-200 leading-relaxed italic font-serif text-xs">
                      {textToCompare ? `"${textToCompare}"` : <span className="text-slate-500">No matching pre-loaded reference for this document. Click "Paste Custom Reference" above.</span>}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Query: {query ? `"${query.slice(0, 32)}..."` : 'Default'}</span>
              <span>Reference Tokens: {liveRouge.rouge1.referenceTokens} words</span>
            </div>
          </div>
        </div>

        {/* AREA 3: EVALUATION RESULTS (ROUGE METRICS) */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-white/10 space-y-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">3</span>
              <div>
                <h2 className="text-sm font-semibold text-white">Evaluation Results</h2>
                <p className="text-[11px] text-slate-400">Quantitative lexical overlap between candidate and reference summaries</p>
              </div>
            </div>

            <div className="text-[11px] font-mono text-cyan-300 bg-cyan-950/50 border border-cyan-500/30 px-3 py-1 rounded-lg self-start sm:self-auto">
              Live Overlap F1: <strong className="text-emerald-400">{liveRouge.rouge1.f1}</strong>
            </div>
          </div>

          {/* ROUGE Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* ROUGE-1 */}
            <div className="p-5 rounded-xl bg-slate-950/60 border border-white/5 hover:border-cyan-500/30 transition-all space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">ROUGE-1</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  Unigram
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white font-mono">{liveRouge.rouge1.f1}</span>
                <span className="text-xs font-mono text-cyan-300 font-semibold">F1 Score</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono bg-slate-900/80 p-2 rounded-lg border border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 block">Precision</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rouge1.precision}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Recall</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rouge1.recall}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Individual word overlap: Measures the percentage of unigrams in the reference summary preserved in our extraction.
              </p>
            </div>

            {/* ROUGE-2 */}
            <div className="p-5 rounded-xl bg-slate-950/60 border border-white/5 hover:border-blue-500/30 transition-all space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">ROUGE-2</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  Bigram
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-blue-400 font-mono">{liveRouge.rouge2.f1}</span>
                <span className="text-xs font-mono text-blue-300 font-semibold">F1 Score</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono bg-slate-900/80 p-2 rounded-lg border border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 block">Precision</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rouge2.precision}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Recall</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rouge2.recall}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Two-word sequence overlap: Assesses phrase-level syntactic fidelity and multi-word terminology retention.
              </p>
            </div>

            {/* ROUGE-L */}
            <div className="p-5 rounded-xl bg-slate-950/60 border border-white/5 hover:border-emerald-500/30 transition-all space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">ROUGE-L</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  LCS Sequence
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">{liveRouge.rougeL.f1}</span>
                <span className="text-xs font-mono text-emerald-300 font-semibold">F1 Score</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono bg-slate-900/80 p-2 rounded-lg border border-white/5">
                <div>
                  <span className="text-[10px] text-slate-400 block">Precision</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rougeL.precision}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Recall</span>
                  <span className="text-slate-200 font-semibold">{liveRouge.rougeL.recall}</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Longest common subsequence overlap: Evaluates structural sentence flow without requiring consecutive word matches.
              </p>
            </div>
          </div>

          {/* Research Integrity Clarification Note */}
          <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-start gap-2.5 text-xs text-slate-400">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="text-white">Academic Integrity Note:</strong> ROUGE measures superficial textual similarity and lexical sequence overlap against a reference text. It does not measure factual accuracy, semantic correctness, or truthfulness.
            </p>
          </div>

          {/* Collapsible Benchmark Reference Matrix */}
          <div>
            <button
              type="button"
              onClick={() => setShowBenchmarkTable(!showBenchmarkTable)}
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors"
            >
              <span>{showBenchmarkTable ? 'Hide Pre-computed Benchmark Matrix' : 'View Pre-computed Benchmark Matrix (Baseline References)'}</span>
              {showBenchmarkTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showBenchmarkTable && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-white/5 bg-slate-950/40 p-4">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-[10px] uppercase">
                      <th className="pb-2">Benchmark Query</th>
                      <th className="pb-2">Annotator</th>
                      <th className="pb-2">ROUGE-1</th>
                      <th className="pb-2">ROUGE-2</th>
                      <th className="pb-2">ROUGE-L</th>
                      <th className="pb-2 text-right">Provenance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[11px]">
                    {queryBenchmarks.map((q, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        <td className="py-2.5 pr-3 font-sans text-white">"{q.query}"</td>
                        <td className="py-2.5 pr-3 text-slate-400">{q.referenceAnnotator}</td>
                        <td className="py-2.5 pr-3 text-cyan-300">{q.rouge1}</td>
                        <td className="py-2.5 pr-3 text-blue-300">{q.rouge2}</td>
                        <td className="py-2.5 pr-3 text-emerald-300">{q.rougeL}</td>
                        <td className="py-2.5 text-right text-slate-500 font-sans">{q.measuredType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
