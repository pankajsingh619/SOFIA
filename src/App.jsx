import React, { useState } from 'react';
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import Toast from './components/common/Toast';
import LandingScreen from './components/screens/LandingScreen';
import DashboardScreen from './components/screens/DashboardScreen';
import NewSummaryScreen from './components/screens/NewSummaryScreen';
import SummaryResultsScreen from './components/screens/SummaryResultsScreen';
import DocumentLibraryScreen from './components/screens/DocumentLibraryScreen';
import SummaryHistoryScreen from './components/screens/SummaryHistoryScreen';
import EvaluationScreen from './components/screens/EvaluationScreen';
import SettingsScreen from './components/screens/SettingsScreen';

import {
  SAMPLE_ACADEMIC_PAPERS,
  MOCK_HISTORY_ENTRIES
} from './data/mockData';

import {
  generateQueryFocusedSummary
} from './services/nlpEngine';

export default function App() {
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [documents, setDocuments] = useState(SAMPLE_ACADEMIC_PAPERS);
  const [summaries, setSummaries] = useState(MOCK_HISTORY_ENTRIES);

  const [activeDocument, setActiveDocument] = useState(SAMPLE_ACADEMIC_PAPERS[0]);
  const [activeQuery, setActiveQuery] = useState('Explain the applications of artificial intelligence in healthcare');
  const [activeLengthMode, setActiveLengthMode] = useState('Medium');
  const [activeRelevanceThreshold, setActiveRelevanceThreshold] = useState(0.20);
  const [activeMmrDiversity, setActiveMmrDiversity] = useState(0.30);
  const [activeRankingMetric, setActiveRankingMetric] = useState('cosine');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [activeSummaryResult, setActiveSummaryResult] = useState(() => {
    const initialDoc = SAMPLE_ACADEMIC_PAPERS[0];
    const initialSentences = initialDoc?.sections ? initialDoc.sections.flatMap(sec => sec.sentences) : [];
    return generateQueryFocusedSummary({
      documentSentences: initialSentences,
      query: 'Explain the applications of artificial intelligence in healthcare',
      lengthMode: 'Medium',
      relevanceThreshold: 0.20,
      mmrDiversity: 0.30,
      rankingMetric: 'cosine'
    });
  });

  const [toast, setToast] = useState(null);

  // Helper: flatten all sentences of a document
  const getDocumentSentences = (doc) => {
    if (!doc || !doc.sections) return [];
    return doc.sections.flatMap(sec => sec.sentences);
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Real execution handler
  const handleGenerateSummary = ({
    document: doc,
    query: q,
    lengthMode: lMode,
    relevanceThreshold: rThresh,
    mmrDiversity: mmrDiv,
    rankingMetric: rMetric
  }) => {
    const docToProcess = doc || activeDocument || documents[0];
    const queryToUse = q || activeQuery;
    const modeToUse = lMode || activeLengthMode;
    const threshToUse = rThresh !== undefined ? rThresh : activeRelevanceThreshold;
    const mmrToUse = mmrDiv !== undefined ? mmrDiv : activeMmrDiversity;
    const metricToUse = rMetric || activeRankingMetric;

    setActiveDocument(docToProcess);
    setActiveQuery(queryToUse);
    setActiveLengthMode(modeToUse);
    setActiveRelevanceThreshold(threshToUse);
    setActiveMmrDiversity(mmrToUse);
    setActiveRankingMetric(metricToUse);

    const sentences = getDocumentSentences(docToProcess);
    const result = generateQueryFocusedSummary({
      documentSentences: sentences,
      query: queryToUse,
      lengthMode: modeToUse,
      relevanceThreshold: threshToUse,
      mmrDiversity: mmrToUse,
      rankingMetric: metricToUse
    });

    setActiveSummaryResult(result);

    // Record into history
    const newHistoryItem = {
      id: `hist-${Date.now()}`,
      documentTitle: docToProcess.title,
      query: queryToUse,
      timestamp: 'Just now',
      lengthMode: modeToUse,
      sentenceCount: result.summarySentences.length,
      compressionRate: result.compressionRatio,
      avgRelevance: result.avgRelevance,
      sentences: result.summarySentences.map(s => s.id)
    };
    setSummaries(prev => [newHistoryItem, ...prev]);

    setActiveScreen('results');
    showToast(`Generated extractive summary (${result.summarySentences.length} sentences extracted)`);
  };

  // Re-run with updated length or parameters directly from results screen
  const handleLengthModeChange = (newMode) => {
    setActiveLengthMode(newMode);
    if (!activeDocument) return;

    const sentences = getDocumentSentences(activeDocument);
    const result = generateQueryFocusedSummary({
      documentSentences: sentences,
      query: activeQuery,
      lengthMode: newMode,
      relevanceThreshold: activeRelevanceThreshold,
      mmrDiversity: activeMmrDiversity,
      rankingMetric: activeRankingMetric
    });
    setActiveSummaryResult(result);
    showToast(`Updated to ${newMode} summary length budget`);
  };

  const handleRegenerate = () => {
    if (!activeDocument) return;
    const sentences = getDocumentSentences(activeDocument);
    const result = generateQueryFocusedSummary({
      documentSentences: sentences,
      query: activeQuery,
      lengthMode: activeLengthMode,
      relevanceThreshold: activeRelevanceThreshold,
      mmrDiversity: activeMmrDiversity,
      rankingMetric: activeRankingMetric
    });
    setActiveSummaryResult(result);
    showToast('Re-ranked sentences using TF-IDF cosine weights');
  };

  const handleCopySummary = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Extractive summary copied to clipboard');
  };

  const handleDownloadSummary = (format, sentences, q, doc) => {
    let content = '';
    let filename = `sophia_summary_${Date.now()}`;

    if (format === 'markdown') {
      filename += '.md';
      content = `# SOPHIA Query-Focused Extractive Summary\n\n` +
        `**Research Query:** ${q}\n` +
        `**Source Document:** ${doc.title}\n` +
        `**Extracted Sentences:** ${sentences.length}\n` +
        `**Engine:** Extractive TF-IDF & Cosine Similarity\n\n` +
        `---\n\n` +
        `### Summary Findings\n\n` +
        sentences.map(s => `${s.text} [${s.id}${s.page ? `, Page ${s.page}` : ''}, Sim: ${s.score}]`).join('\n\n') +
        `\n\n---\n*Extracted via SOPHIA Academic NLP Platform*`;
    } else if (format === 'txt') {
      filename += '.txt';
      content = `SOPHIA QUERY-FOCUSED SUMMARY\n\nQuery: ${q}\nDocument: ${doc.title}\n\n` +
        sentences.map(s => `[${s.id}] ${s.text}`).join('\n\n');
    } else {
      filename += '.json';
      content = JSON.stringify({
        query: q,
        documentTitle: doc.title,
        extractedAt: new Date().toISOString(),
        meanCosineRelevance: activeSummaryResult?.avgRelevance,
        sentences: sentences.map(s => ({
          id: s.id,
          page: s.page,
          score: s.score,
          text: s.text,
          matchedTerms: s.matchedTerms
        }))
      }, null, 2);
    }

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Downloaded summary in ${format.toUpperCase()} format`);
  };

  // Open past summary from history
  const handleViewHistoricalSummary = (histItem) => {
    const matchedDoc = documents.find(d => d.title === histItem.documentTitle) || documents[0];
    setActiveDocument(matchedDoc);
    setActiveQuery(histItem.query);
    setActiveLengthMode(histItem.lengthMode || 'Medium');

    const sentences = getDocumentSentences(matchedDoc);
    const result = generateQueryFocusedSummary({
      documentSentences: sentences,
      query: histItem.query,
      lengthMode: histItem.lengthMode || 'Medium'
    });
    setActiveSummaryResult(result);
    setActiveScreen('results');
    showToast(`Loaded summary for "${histItem.query.slice(0, 30)}..."`);
  };

  // Delete document
  const handleDeleteDocument = (docId) => {
    setDocuments(prev => prev.filter(d => d.id !== docId));
    showToast('Document removed from local corpus', 'info');
  };

  // Delete history item
  const handleDeleteHistoryItem = (histId) => {
    setSummaries(prev => prev.filter(h => h.id !== histId));
    showToast('Removed entry from extraction ledger', 'info');
  };

  // If on public landing page
  if (activeScreen === 'landing') {
    return (
      <LandingScreen
        onGetStarted={() => setActiveScreen('dashboard')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070A11] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Consistent Left Sidebar */}
      <Sidebar
        activeScreen={activeScreen}
        setActiveScreen={setActiveScreen}
        documentCount={documents.length}
        historyCount={summaries.length}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area with Sticky Header */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#070A11]">
        <Header
          activeScreen={activeScreen}
          setActiveScreen={setActiveScreen}
          activeDocument={activeDocument}
          onQuickSearch={(_query) => {
            // Quick switch to documents if searching
            if (activeScreen !== 'documents' && activeScreen !== 'history') {
              setActiveScreen('documents');
            }
          }}
          onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
        />

        <main className="flex-1 overflow-y-auto">
          {activeScreen === 'dashboard' && (
            <DashboardScreen
              documents={documents}
              summaries={summaries}
              onNewSummary={(doc) => {
                if (doc) setActiveDocument(doc);
                setActiveScreen('new-summary');
              }}
              onViewDocument={(doc) => {
                setActiveDocument(doc);
                setActiveScreen('documents');
              }}
              onViewSummary={handleViewHistoricalSummary}
            />
          )}

          {activeScreen === 'new-summary' && (
            <NewSummaryScreen
              documents={documents}
              selectedDocument={activeDocument}
              setSelectedDocument={setActiveDocument}
              onGenerateSummary={handleGenerateSummary}
            />
          )}

          {activeScreen === 'results' && activeSummaryResult && (
            <SummaryResultsScreen
              summaryResult={activeSummaryResult}
              document={activeDocument}
              query={activeQuery}
              lengthMode={activeLengthMode}
              setLengthMode={handleLengthModeChange}
              onRegenerate={handleRegenerate}
              onCopySummary={handleCopySummary}
              onDownloadSummary={handleDownloadSummary}
              onEditQuery={() => setActiveScreen('new-summary')}
              onAdjustThreshold={(newThreshold) => {
                setActiveRelevanceThreshold(newThreshold);
                const sentences = getDocumentSentences(activeDocument);
                const result = generateQueryFocusedSummary({
                  documentSentences: sentences,
                  query: activeQuery,
                  lengthMode: activeLengthMode,
                  relevanceThreshold: newThreshold,
                  mmrDiversity: activeMmrDiversity,
                  rankingMetric: activeRankingMetric
                });
                setActiveSummaryResult(result);
                showToast(`Adjusted relevance threshold to ${newThreshold.toFixed(2)} and re-evaluated`);
              }}
            />
          )}

          {activeScreen === 'documents' && (
            <DocumentLibraryScreen
              documents={documents}
              onOpenDocument={(doc) => {
                setActiveDocument(doc);
                setActiveScreen('new-summary');
              }}
              onCreateSummary={(doc) => {
                if (doc) setActiveDocument(doc);
                setActiveScreen('new-summary');
              }}
              onDeleteDocument={handleDeleteDocument}
            />
          )}

          {activeScreen === 'history' && (
            <SummaryHistoryScreen
              history={summaries}
              onViewSummary={handleViewHistoricalSummary}
              onCopyText={handleCopySummary}
              onDeleteHistoryItem={handleDeleteHistoryItem}
            />
          )}

          {activeScreen === 'evaluation' && (
            <EvaluationScreen summaryResult={activeSummaryResult} document={activeDocument} query={activeQuery} />
          )}

          {activeScreen === 'settings' && (
            <SettingsScreen
              onSaveSettings={(prefs) => {
                if (prefs.defaultLength) setActiveLengthMode(prefs.defaultLength);
                showToast('Preferences updated successfully');
              }}
            />
          )}
        </main>
      </div>

      {/* Global Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
