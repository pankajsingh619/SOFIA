import React, { useState, useMemo } from 'react';
import {
  Copy,
  Download,
  RotateCw,
  Search,
  AlertCircle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Quote,
  Sliders,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function SummaryResultsScreen({
  summaryResult,
  document,
  query,
  lengthMode,
  setLengthMode,
  onRegenerate,
  onCopySummary,
  onDownloadSummary,
  onEditQuery,
  onAdjustThreshold
}) {
  const [selectedSentenceId, setSelectedSentenceId] = useState(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showCiteModal, setShowCiteModal] = useState(false);
  const [copiedCiteFormat, setCopiedCiteFormat] = useState(null);

  const {
    summarySentences = [],
    rankedScores = [],
    mmrLedger = [],
    isThresholdMet = true,
    thresholdValue = 0.15,
    avgRelevance = 0,
    compressionRatio = '0%',
    processingTimeMs = 0,
    highestBelowScore = 0,
    highestBelowSentenceId = null,
    highestBelowSentenceText = null,
    parameterAudit = {}
  } = summaryResult || {};

  // Find all sentences in document for context inspection
  const allDocSentences = useMemo(() => {
    if (!document || !document.sections) return [];
    return document.sections.flatMap(sec => sec.sentences);
  }, [document]);

  // BibTeX and APA citations
  const bibtexCitation = `@article{sophia_${document?.id || 'demo'},
  title = {${document?.title || 'Academic Corpus'}},
  author = {${document?.authors || 'Academic Authors'}},
  journal = {${document?.journal || 'Academic Journal'}},
  year = {2026},
  doi = {${document?.doi || '10.1016/j.academic.2026'}},
  note = {Query-focused extractive summary via SOPHIA NLP (Query: "${query}")}
}`;

  const apaCitation = `${document?.authors || 'Academic Authors'} (2026). ${document?.title || 'Academic Corpus'}. ${document?.journal || 'Journal'}. Extracted via SOPHIA.`;

  const copyCitation = (text, format) => {
    navigator.clipboard.writeText(text);
    setCopiedCiteFormat(format);
    setTimeout(() => setCopiedCiteFormat(null), 2000);
  };

  const highestScore = rankedScores[0]?.score || highestBelowScore || 0;
  const highestText = rankedScores[0]?.text || highestBelowSentenceText;
  const highestId = rankedScores[0]?.id || highestBelowSentenceId;

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-6 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider font-semibold">
              Extractive Summary
            </span>
            <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verbatim Source Sentences</span>
            </div>
          </div>
          <h1 className="text-xl font-bold text-white truncate max-w-2xl" title={document?.title}>
            {document?.title || 'Academic Document'}
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            {document?.authors} • {document?.format} {document?.pages ? `(${document.pages} pages)` : '(Unpaginated)'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRegenerate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 transition-colors"
            title="Re-run extractive ranking"
          >
            <RotateCw className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Re-rank</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCiteModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 transition-colors"
          >
            <Quote className="w-3.5 h-3.5 text-amber-400" />
            <span>Cite</span>
          </button>

          {isThresholdMet && summarySentences.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => onCopySummary(summarySentences.map(s => s.text).join(' '))}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5 text-blue-400" />
                <span>Copy</span>
              </button>

              <button
                type="button"
                onClick={() => onDownloadSummary('json', summarySentences, query, document)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-950/40 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>

              <button
                type="button"
                onClick={() => onDownloadSummary('txt', summarySentences, query, document)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>TXT</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Research Query Bar */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <Search className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 sm:mt-0" />
          <div className="min-w-0">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block sm:inline sm:mr-2">Target Query:</span>
            <span className="text-xs sm:text-sm font-medium text-white italic">"{query}"</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Length switch pills */}
          <div className="flex items-center bg-slate-950/80 p-0.5 rounded-lg border border-white/10 text-xs">
            {['Short', 'Medium', 'Detailed'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLengthMode(m)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                  lengthMode === m
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onEditQuery}
            className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline font-mono"
          >
            Edit Query
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      {!isThresholdMet || summarySentences.length === 0 ? (
        /* PRIORITY 3: RELEVANCE THRESHOLD FAILURE GUIDANCE PANEL */
        <div className="rounded-2xl bg-slate-900/80 border border-amber-500/30 p-8 space-y-6 shadow-xl text-center max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold uppercase">
              Relevance Threshold Not Met
            </span>
            <h2 className="text-lg font-bold text-white">
              No Sentences Above Configured Threshold (τ ≥ {thresholdValue.toFixed(2)})
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-lg mx-auto">
              SOPHIA operates deterministically and <strong className="text-white">will not fabricate or hallucinate</strong> sentences. The research query does not share sufficient terminology with this document to satisfy the relevance threshold.
            </p>
          </div>

          {/* Highest Scoring Sentence Card */}
          {highestScore > 0 && (
            <div className="p-4 rounded-xl bg-slate-950/70 border border-white/10 text-left text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono">
                <span className="font-semibold text-slate-300">Highest-Scoring Candidate in Document:</span>
                <span className="text-amber-400 font-bold font-mono">Similarity: {highestScore.toFixed(3)}</span>
              </div>
              <p className="text-slate-200 italic font-serif leading-relaxed">
                "{highestText}"
              </p>
              {highestId && (
                <span className="text-[10px] font-mono text-slate-400 block">
                  Candidate ID: [{highestId}]
                </span>
              )}
            </div>
          )}

          {/* Diagnostic Guidance & Controlled Lower-Threshold Action */}
          <div className="p-4 rounded-xl bg-slate-950/50 border border-white/5 text-left text-xs space-y-2">
            <span className="font-semibold text-slate-300 block">Suggested Next Steps:</span>
            <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px] leading-relaxed">
              <li>Check your query terms: Ensure the question uses terms that actually appear in the document text.</li>
              <li>Lower the relevance threshold: If the concepts are related, lower the threshold to allow lower-overlap sentences.</li>
              <li>Refine the research query to focus on specific topics addressed in the document body.</li>
            </ul>
          </div>

          {/* Controlled User Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const targetThresh = highestScore > 0 ? Math.max(0.05, Number((highestScore - 0.02).toFixed(2))) : 0.10;
                onAdjustThreshold(targetThresh);
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Lower Threshold to {highestScore > 0 ? Math.max(0.05, Number((highestScore - 0.02).toFixed(2))) : '0.10'} & Retry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onEditQuery}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 transition-colors"
            >
              Refine Research Query
            </button>
          </div>
        </div>
      ) : (
        /* SUCCESSFUL SUMMARY SECTION */
        <div className="space-y-6">
          {/* Summary Overview Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 block uppercase">Extracted Sentences</span>
              <span className="text-base font-bold text-white">{summarySentences.length} of {allDocSentences.length}</span>
              <span className="text-[10px] text-cyan-300 block">{compressionRatio} compression</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 block uppercase">Mean Relevance</span>
              <span className="text-base font-bold text-emerald-400">{avgRelevance}</span>
              <span className="text-[10px] text-slate-400 block">
                {summaryResult.rankingMetric === 'bm25' ? 'BM25 Normalized' : 'TF-IDF Cosine'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 block uppercase">Active Threshold</span>
              <span className="text-base font-bold text-cyan-300">τ ≥ {thresholdValue}</span>
              <span className="text-[10px] text-slate-400 block">MMR λ = {summaryResult.mmrLambda || 0.30}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/70 border border-white/5">
              <span className="text-[10px] text-slate-400 block uppercase">Execution Runtime</span>
              <span className="text-base font-bold text-purple-300">{processingTimeMs} ms</span>
              <span className="text-[10px] text-slate-400 block">Deterministic NLP</span>
            </div>
          </div>

          {/* Generated Extractive Sentences List */}
          <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 space-y-4 shadow-lg">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-white">Generated Summary</h2>
                <span className="text-[11px] font-mono text-slate-400">({summarySentences.length} sentences)</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                Click any citation tag to view sentence source context
              </span>
            </div>

            <div className="space-y-3">
              {summarySentences.map((sentence, index) => {
                const isSelected = selectedSentenceId === sentence.id;
                return (
                  <div
                    key={sentence.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-950/30'
                        : 'bg-slate-950/60 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-sans">
                        {sentence.text}
                      </p>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Sentence Citation Tag */}
                        <button
                          type="button"
                          onClick={() => setSelectedSentenceId(isSelected ? null : sentence.id)}
                          className="px-2 py-0.5 rounded font-mono text-[11px] bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 font-semibold hover:bg-cyan-500/30 transition-colors"
                          title="Click to view original source context"
                        >
                          {sentence.page ? `[Page ${sentence.page}, ${sentence.id}]` : `[${sentence.id}]`}
                        </button>

                        <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-900 text-slate-400 border border-white/5" title={summaryResult.rankingMetric === 'bm25' ? 'Normalized Okapi BM25 score' : 'TF-IDF Cosine similarity score'}>
                          {summaryResult.rankingMetric === 'bm25' ? 'BM25:' : 'Cosine:'} {sentence.score}
                        </span>
                      </div>
                    </div>

                    {/* Expandable Source Context Inspector */}
                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-white/10 text-xs space-y-1.5 bg-black/30 p-3 rounded-lg font-mono">
                        <div className="flex items-center justify-between text-slate-400 text-[10px]">
                          <span>ORIGINAL DOCUMENT TRACEABILITY</span>
                          <span className="text-cyan-300">Token ID: {sentence.id}</span>
                        </div>
                        <p className="text-slate-300 text-xs font-sans">
                          {sentence.text}
                        </p>
                        <div className="flex items-center gap-4 text-[10px] text-slate-400 pt-1">
                          <span>Source Page: {sentence.page ? `Page ${sentence.page}` : 'Unpaginated (Plaintext / Direct Input)'}</span>
                          <span>MMR Selection Step: {sentence.mmrStep || index + 1}</span>
                          <span>Similarity Score: {sentence.score}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Technical Details (Collapsible) */}
          <div className="rounded-2xl bg-slate-900/50 border border-white/5 p-4 shadow-sm">
            <button
              type="button"
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="w-full flex items-center justify-between text-xs text-slate-300 hover:text-white font-medium"
            >
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>Technical Details & MMR Selection Sequence</span>
              </div>
              {showTechnicalDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showTechnicalDetails && (
              <div className="mt-4 pt-4 border-t border-white/5 space-y-4 text-xs font-mono">
                {/* MMR Selection Ledger */}
                {mmrLedger.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-slate-400 text-[11px] block">Greedy MMR Extraction Ledger (λ = {summaryResult.mmrLambda}):</span>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[11px] text-slate-300">
                        <thead>
                          <tr className="border-b border-white/10 text-slate-400">
                            <th className="py-1 px-2">Step</th>
                            <th className="py-1 px-2">Selected ID</th>
                            <th className="py-1 px-2">Relevance</th>
                            <th className="py-1 px-2">Redundancy</th>
                            <th className="py-1 px-2">Redundant With</th>
                            <th className="py-1 px-2">MMR Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mmrLedger.map((row) => (
                            <tr key={row.step} className="border-b border-white/5 hover:bg-white/5">
                              <td className="py-1 px-2 text-cyan-300">{row.step}</td>
                              <td className="py-1 px-2 font-bold text-white">[{row.sentenceId}]</td>
                              <td className="py-1 px-2 text-emerald-400">{row.relevanceScore}</td>
                              <td className="py-1 px-2 text-amber-400">{row.redundancyScore}</td>
                              <td className="py-1 px-2 text-slate-400">{row.redundantWith || 'None (E = ∅)'}</td>
                              <td className="py-1 px-2 text-cyan-300 font-semibold">{row.mmrScore}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Candidate Decision Ledger */}
                {summaryResult.candidateDiagnostics && summaryResult.candidateDiagnostics.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-slate-400 text-[11px] block font-medium">Candidate Sentences Decision Ledger (All Document Sentences):</span>
                      <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 shrink-0">
                        Active Decision Metric: {summaryResult.rankingMetric === 'bm25' ? 'Okapi BM25 (Normalized)' : 'TF-IDF Cosine Similarity'}
                      </span>
                    </div>
                    <div className="overflow-x-auto max-h-60 overflow-y-auto">
                      <table className="w-full text-left text-[11px] text-slate-300">
                        <thead className="sticky top-0 bg-[#0F172A]">
                          <tr className="border-b border-white/10 text-slate-400">
                            <th className="py-1 px-2">ID</th>
                            <th className="py-1 px-2">Relevance ({summaryResult.rankingMetric === 'bm25' ? 'BM25' : 'Cosine'})</th>
                            <th className={`py-1 px-2 ${summaryResult.rankingMetric === 'cosine' ? 'text-cyan-400 font-semibold' : ''}`}>
                              Cosine {summaryResult.rankingMetric === 'cosine' ? '★ Active' : ''}
                            </th>
                            <th className={`py-1 px-2 ${summaryResult.rankingMetric === 'bm25' ? 'text-cyan-400 font-semibold' : ''}`}>
                              BM25 (Norm) {summaryResult.rankingMetric === 'bm25' ? '★ Active' : ''}
                            </th>
                            <th className="py-1 px-2">Threshold Decision</th>
                            <th className="py-1 px-2">Redundancy</th>
                            <th className="py-1 px-2">Final Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {summaryResult.candidateDiagnostics.map((row) => (
                            <tr key={row.sentenceId} className="border-b border-white/5 hover:bg-white/5" title={row.exclusionReason || 'Selected for summary'}>
                              <td className="py-1 px-2 font-bold text-white">[{row.sentenceId}]</td>
                              <td className="py-1 px-2 text-emerald-400 font-mono">{row.relevanceScore}</td>
                              <td className="py-1 px-2 text-slate-400 font-mono text-[10px]">{row.cosineSimilarity ?? row.relevanceScore}</td>
                              <td className="py-1 px-2 text-slate-400 font-mono text-[10px]" title={`Normalized BM25: ${row.normalizedBM25 ?? row.bm25Score ?? '—'} | Raw BM25: ${row.rawBM25 ?? '—'}`}>
                                {row.normalizedBM25 ?? row.bm25Score ?? '—'}
                              </td>
                              <td className="py-1 px-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] ${row.meetsThreshold ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                  {row.thresholdDecision}
                                </span>
                              </td>
                              <td className="py-1 px-2 text-amber-400 font-mono text-[10px]">{row.redundancyScore} ({row.redundantWith})</td>
                              <td className="py-1 px-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-help ${
                                  row.finalSelectionStatus === 'SELECTED'
                                    ? 'bg-cyan-500/10 text-cyan-300'
                                    : row.finalSelectionStatus === 'EXCLUDED_BY_THRESHOLD'
                                      ? 'bg-slate-500/10 text-slate-400'
                                      : 'bg-amber-500/10 text-amber-300'
                                }`}>
                                  {row.finalSelectionStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Parameter Audit Block */}
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-400 space-y-1">
                  <span className="text-cyan-300 block font-semibold">Scientific Reproducibility Audit:</span>
                  <pre className="text-[10px] text-slate-300 overflow-x-auto">
                    {JSON.stringify(parameterAudit, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Citation Modal */}
      {showCiteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-white/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="text-sm font-semibold text-white">Cite Document & Extractive Summary</h3>
              <button
                type="button"
                onClick={() => setShowCiteModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-300">BibTeX Citation</span>
                  <button
                    type="button"
                    onClick={() => copyCitation(bibtexCitation, 'bibtex')}
                    className="text-cyan-400 hover:text-cyan-300 font-mono text-[11px]"
                  >
                    {copiedCiteFormat === 'bibtex' ? 'Copied!' : 'Copy BibTeX'}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={6}
                  value={bibtexCitation}
                  className="w-full bg-slate-950 p-3 rounded-lg border border-white/10 font-mono text-[10px] text-slate-300"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-300">APA Citation</span>
                  <button
                    type="button"
                    onClick={() => copyCitation(apaCitation, 'apa')}
                    className="text-cyan-400 hover:text-cyan-300 font-mono text-[11px]"
                  >
                    {copiedCiteFormat === 'apa' ? 'Copied!' : 'Copy APA'}
                  </button>
                </div>
                <p className="p-3 bg-slate-950 rounded-lg border border-white/10 text-slate-300 text-[11px]">
                  {apaCitation}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
