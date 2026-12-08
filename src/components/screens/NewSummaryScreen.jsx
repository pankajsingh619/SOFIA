import React, { useState, useRef, useMemo } from 'react';
import {
  Upload,
  FileText,
  X,
  Sparkles,
  Sliders,
  Check,
  ChevronDown,
  ChevronUp,
  Info,
  Edit3,
  ArrowRight
} from 'lucide-react';
import { PRESET_QUERIES } from '../../data/mockData';
import {
  tokenizeSentences,
  computeDocumentStatistics,
  analyzeQueryTerms
} from '../../services/nlpEngine';

export default function NewSummaryScreen({
  documents,
  selectedDocument,
  setSelectedDocument,
  onGenerateSummary
}) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'paste'
  const [pastedText, setPastedText] = useState('');
  const [query, setQuery] = useState('Explain the applications of artificial intelligence in healthcare');
  const [lengthMode, setLengthMode] = useState('Medium'); // 'Short' | 'Medium' | 'Detailed'
  const [relevanceThreshold, setRelevanceThreshold] = useState(0.15);
  const [rankingMetric, setRankingMetric] = useState('cosine'); // 'cosine' | 'bm25'
  const [mmrDiversity, setMmrDiversity] = useState(0.30); // lambda penalty weight
  const [isDragging, setIsDragging] = useState(false);
  const [customFile, setCustomFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef(null);

  const activeDoc = customFile || selectedDocument || documents[0];

  // Priority 2 Fix: Genuinely derive active sentences from current input source
  // When activeTab is 'paste', tokenize the pastedText.
  // When activeTab is 'upload', use the active uploaded or selected document.
  const activeSentences = useMemo(() => {
    if (activeTab === 'paste') {
      if (!pastedText.trim()) return [];
      return tokenizeSentences(pastedText);
    }
    if (!activeDoc || !activeDoc.sections) return [];
    return activeDoc.sections.flatMap(sec => sec.sentences);
  }, [activeTab, pastedText, activeDoc]);

  // Compute live corpus statistics on the ACTIVE source only
  const docStats = useMemo(() => {
    return computeDocumentStatistics(activeSentences);
  }, [activeSentences]);

  // Compute live query term analysis on the ACTIVE source only
  const queryTermsAnalysis = useMemo(() => {
    if (!query.trim() || activeSentences.length === 0) return [];
    return analyzeQueryTerms(query, activeSentences);
  }, [query, activeSentences]);

  // Priority 1: Clear, honest TXT file ingestion handler
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');

    const extension = file.name.split('.').pop()?.toLowerCase();

    // Size limit
    if (file.size > 25 * 1024 * 1024) {
      setFileError('File exceeds the 25 MB limit.');
      e.target.value = '';
      return;
    }

    // Empty file validation
    if (file.size === 0) {
      setFileError('The selected file is empty (0 bytes). Please select a file with text.');
      e.target.value = '';
      return;
    }

    // Honest format validation
    if (extension !== 'txt') {
      setFileError(`.${extension || 'unknown'} files are not supported in this presentation build. PDF/DOCX layout extraction is scheduled for Phase 2. Please upload a TXT file or paste text directly.`);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setFileError('Failed to read the file. Please try another TXT file.');
    reader.onload = (event) => {
      try {
        const text = String(event.target?.result || '').replace(/^\uFEFF/, '').trim();
        if (!text) {
          setFileError('This TXT file contains no readable text.');
          return;
        }
        const sentences = tokenizeSentences(text).map((sentence, index) => ({
          ...sentence,
          id: `S${index + 1}`,
          index: index + 1,
          page: null // Unpaginated plain text
        }));
        if (!sentences.length) {
          setFileError('No complete sentences could be extracted from this file.');
          return;
        }
        const docObj = {
          id: `user-txt-${Date.now()}`,
          title: file.name,
          authors: 'User Uploaded File',
          journal: 'Plaintext Document',
          format: 'TXT',
          size: `${(file.size / 1024).toFixed(1)} KB`,
          pages: null,
          uploadDate: 'Just now',
          status: 'Indexed',
          summaryCount: 0,
          sections: [{ heading: 'Document Body', page: null, sentences }]
        };
        setCustomFile(docObj);
        setSelectedDocument(docObj);
      } catch (err) {
        setFileError(`Failed to process TXT file: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileChange({ target: { files: [file] } });
    }
  };

  // Execution trigger without artificial timers
  const handleStartSummarization = () => {
    setFileError('');

    if (activeTab === 'paste' && !pastedText.trim()) {
      setFileError('Please paste academic text into the editor before generating a summary.');
      return;
    }

    if (!query.trim()) {
      setFileError('Please enter a research query to focus the summary.');
      return;
    }

    const docToUse = activeTab === 'paste' && pastedText.trim()
      ? {
          id: `paste-${Date.now()}`,
          title: 'Pasted Academic Text Excerpt',
          authors: 'Direct Workspace Input',
          journal: 'User Session',
          format: 'TXT',
          size: `${(pastedText.length / 1024).toFixed(1)} KB`,
          pages: null, // Unpaginated
          uploadDate: 'Just now',
          status: 'Indexed',
          summaryCount: 0,
          sections: [{ heading: 'Text Excerpt', page: null, sentences: activeSentences }]
        }
      : activeDoc;

    if (!docToUse?.sections?.some(section => section.sentences?.length)) {
      setFileError('The active source contains no extractable sentences.');
      return;
    }

    setIsProcessing(true);

    // Direct synchronous execution via microtask so UI shows clean state
    setTimeout(() => {
      onGenerateSummary({
        document: docToUse,
        query: query.trim(),
        lengthMode,
        relevanceThreshold,
        mmrDiversity,
        rankingMetric
      });
      setIsProcessing(false);
    }, 40);
  };

  const loadHealthcareSample = () => {
    const sample = documents[0];
    if (!sample) return;
    const allText = [sample.abstract, ...sample.sections.flatMap(s => s.sentences.map(x => x.text))].filter(Boolean).join(' ');
    setPastedText(allText);
    setFileError('');
  };

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8 select-none">
      {/* Page Title */}
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
            Query-Focused Extractive Summarization
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Create New Summary
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
          Follow the 3 guided stages below to extract query-relevant verbatim sentences from your academic document.
        </p>
      </div>

      <div className="space-y-6">
        {/* STAGE 1: CHOOSE YOUR SOURCE */}
        <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 space-y-5 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">1</span>
              <div>
                <h2 className="text-sm font-semibold text-white">Choose Your Source</h2>
                <p className="text-[11px] text-slate-400">Upload a TXT document or paste academic text directly</p>
              </div>
            </div>

            {/* Source Tabs */}
            <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => { setActiveTab('upload'); setFileError(''); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'upload'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload TXT File</span>
              </button>

              <button
                type="button"
                onClick={() => { setActiveTab('paste'); setFileError(''); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all ${
                  activeTab === 'paste'
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Paste Text Directly</span>
              </button>
            </div>
          </div>

          {fileError && (
            <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-3 text-xs text-rose-200 flex items-start gap-2">
              <span className="font-semibold text-rose-400">Notice:</span>
              <span>{fileError}</span>
            </div>
          )}

          {activeTab === 'upload' ? (
            <div className="space-y-4">
              {/* Drag and Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-cyan-400 bg-cyan-950/30 scale-[1.01]'
                    : 'border-white/10 hover:border-cyan-500/40 bg-slate-950/40'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".txt"
                  className="hidden"
                />

                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto mb-3 shadow-inner">
                  <Upload className="w-6 h-6" />
                </div>

                <p className="text-sm font-semibold text-white">
                  Drop your academic document here, or browse files
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Supported format in this release: <strong className="text-cyan-300 font-mono">TXT</strong> (up to 25 MB)
                </p>

                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Browse Local TXT Files</span>
                </div>
              </div>

              {/* Limitation Transparency Note */}
              <div className="p-3 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-2.5 text-xs text-slate-400">
                <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-300">Format Notice:</strong> To ensure layout integrity and prevent column interleaving, PDF and DOCX uploads will be enabled in Phase 2 with certified layout parsers. Use TXT or paste text directly for immediate evaluation.
                </span>
              </div>

              {/* Benchmark Demonstration Document Picker */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-semibold text-slate-300">Or use bundled demonstration paper:</span>
                  <select
                    value={activeDoc.id}
                    onChange={(e) => {
                      const found = documents.find(d => d.id === e.target.value);
                      if (found) {
                        setSelectedDocument(found);
                        setCustomFile(null);
                        setFileError('');
                      }
                    }}
                    className="bg-slate-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    {documents.map(d => (
                      <option key={d.id} value={d.id}>
                        [{d.format}] {d.title.slice(0, 48)}...
                      </option>
                    ))}
                  </select>
                </div>
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>{activeSentences.length} sentences indexed</span>
                </span>
              </div>

              {/* Active Document Card with Real-Time Corpus Metrics */}
              {activeDoc && (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-cyan-500/20 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white truncate">
                            {activeDoc.title}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 shrink-0 font-semibold">
                            {activeDoc.format}
                          </span>
                          {activeDoc.id.startsWith('doc-') && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
                              Demonstration Baseline
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {activeDoc.size} • {activeDoc.pages ? `${activeDoc.pages} pages` : 'Unpaginated'} • Status: <span className="text-emerald-400 font-semibold">Ready for extraction</span>
                        </p>
                      </div>
                    </div>

                    {customFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomFile(null);
                          setSelectedDocument(documents[0]);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                        title="Remove uploaded document"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Document Corpus Analytics Strip */}
                  <div className="pt-2 border-t border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono text-slate-400">
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="block text-slate-200 font-semibold text-xs">{docStats.sentenceCount}</span>
                      <span>Total Sentences</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="block text-slate-200 font-semibold text-xs">~{docStats.wordCount}</span>
                      <span>Word Tokens</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="block text-cyan-300 font-semibold text-xs">{docStats.vocabSize}</span>
                      <span>Vocabulary |V|</span>
                    </div>
                    <div className="bg-slate-900/80 p-2 rounded-lg">
                      <span className="block text-emerald-400 font-semibold text-xs">{docStats.sparsity}</span>
                      <span>Matrix Sparsity</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Paste Text Tab */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Paste academic text, methodology, or excerpts below:</span>
                <button
                  type="button"
                  onClick={loadHealthcareSample}
                  className="text-cyan-400 hover:text-cyan-300 hover:underline font-mono text-[11px]"
                >
                  Load Healthcare Demonstration Excerpt
                </button>
              </div>

              <textarea
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste research paper abstract, methodology, or body text here..."
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/60 font-mono leading-relaxed"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono bg-slate-950/60 px-3 py-2 rounded-lg border border-white/5">
                <span>
                  {pastedText.split(/\s+/).filter(Boolean).length} words • {pastedText.length} characters • {activeSentences.length} sentences
                </span>
                <span className="text-cyan-300">
                  Vocab size: {docStats.vocabSize} unique terms
                </span>
              </div>
            </div>
          )}
        </div>

        {/* STAGE 2: ENTER YOUR RESEARCH QUERY */}
        <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 space-y-4 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">2</span>
              <div>
                <h2 className="text-sm font-semibold text-white">What do you want to find in this document?</h2>
                <p className="text-[11px] text-slate-400">SOPHIA extracts verbatim sentences most relevant to this specific research question</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
              TF-IDF Vector Projection
            </span>
          </div>

          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Explain the applications of artificial intelligence in healthcare"
              className="w-full bg-slate-950/90 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500/60 transition-colors shadow-inner"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                title="Clear query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Live Query Term Grounding (Strictly references active source) */}
          {queryTermsAnalysis.length > 0 && (
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-white/5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Active Source Term Grounding:</span>
                <span className="text-emerald-400 font-semibold">
                  {queryTermsAnalysis.filter(t => t.frequencyInDoc > 0).length} of {queryTermsAnalysis.length} query terms occur in source
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {queryTermsAnalysis.map((item, idx) => (
                  <span
                    key={idx}
                    className={`text-[11px] font-mono px-2 py-0.5 rounded border flex items-center gap-1.5 ${
                      item.frequencyInDoc > 0
                        ? 'bg-cyan-950/50 border-cyan-500/40 text-cyan-200'
                        : 'bg-slate-900 border-white/5 text-slate-400'
                    }`}
                  >
                    <span className="font-semibold">{item.term}</span>
                    <span className="text-cyan-400">IDF {item.idf}</span>
                    <span className={item.frequencyInDoc > 0 ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      ({item.frequencyInDoc} in text)
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Preset Example Queries */}
          <div>
            <span className="text-[11px] text-slate-400 font-medium block mb-2">
              Example research queries:
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESET_QUERIES.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuery(preset)}
                  className={`text-[11px] px-3 py-1.5 rounded-lg transition-all text-left ${
                    query === preset
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 font-medium shadow-sm'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-transparent'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* STAGE 3: CONFIGURE & GENERATE */}
        <div className="rounded-2xl bg-slate-900/70 border border-white/10 p-6 space-y-5 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-xs flex items-center justify-center font-bold">3</span>
              <div>
                <h2 className="text-sm font-semibold text-white">Configure Summary & Generate</h2>
                <p className="text-[11px] text-slate-400">Select sentence length budget and run extractive ranking</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono transition-colors"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{showAdvanced ? 'Hide Advanced' : 'Advanced Settings'}</span>
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Summary Length Budget Segmented Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: 'Short',
                label: 'Short',
                budget: '3 sentences',
                desc: 'Concise, high-precision findings only'
              },
              {
                id: 'Medium',
                label: 'Medium (Balanced)',
                budget: '5 sentences',
                desc: 'Optimal balance of context and brevity'
              },
              {
                id: 'Detailed',
                label: 'Detailed',
                budget: '8 sentences',
                desc: 'In-depth excerpt with supporting context'
              }
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setLengthMode(mode.id)}
                className={`p-4 rounded-xl text-left border transition-all ${
                  lengthMode === mode.id
                    ? 'bg-cyan-500/15 border-cyan-500/50 shadow-md shadow-cyan-950/30'
                    : 'bg-slate-950/40 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${lengthMode === mode.id ? 'text-cyan-300' : 'text-slate-200'}`}>
                    {mode.label}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-300">
                    {mode.budget}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{mode.desc}</p>
              </button>
            ))}
          </div>

          {/* Collapsible Advanced Settings */}
          {showAdvanced && (
            <div className="pt-4 border-t border-white/5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Ranking Method */}
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">
                    Ranking Algorithm
                  </label>
                  <select
                    value={rankingMetric}
                    onChange={(e) => setRankingMetric(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="cosine">Cosine Similarity (Standard TF-IDF Vector)</option>
                    <option value="bm25">Okapi BM25 (Probabilistic Term Saturation)</option>
                  </select>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Cosine scores geometric angle; BM25 scales term saturation.
                  </span>
                </div>

                {/* MMR Diversity Lambda */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-300 font-medium">MMR Diversity Penalty (λ):</span>
                    <span className="font-mono text-cyan-300">{mmrDiversity.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.00"
                    max="0.60"
                    step="0.05"
                    value={mmrDiversity}
                    onChange={(e) => setMmrDiversity(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 bg-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 font-mono block">
                    Relevance: {(1 - mmrDiversity).toFixed(2)}, Redundancy Penalty: {mmrDiversity.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Threshold Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Relevance Threshold (τ):</span>
                  <span className="font-mono text-cyan-300">{relevanceThreshold.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.60"
                  step="0.05"
                  value={relevanceThreshold}
                  onChange={(e) => setRelevanceThreshold(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-slate-800"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Sentences scoring below {relevanceThreshold.toFixed(2)} are excluded. If no sentence qualifies, SOPHIA displays an informative mismatch screen without fabricating.
                </p>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleStartSummarization}
              disabled={isProcessing}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-semibold text-sm shadow-xl shadow-cyan-950/40 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                  <span>Extracting Sentences...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>Generate Extractive Summary</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
