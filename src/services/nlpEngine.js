// SOPHIA Core Extractive NLP Engine
// Implements deterministic Query-Focused Summarization via Tokenization, TF-IDF, BM25, Cosine Similarity, and MMR

export const ACADEMIC_STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by",
  "can", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing",
  "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't",
  "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here", "here's", "hers", "herself",
  "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is",
  "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself", "no",
  "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves",
  "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so",
  "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there",
  "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to",
  "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
  "weren't", "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's",
  "whom", "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're",
  "you've", "your", "yours", "yourself", "yourselves", "also", "thus", "therefore", "furthermore", "however"
]);

/**
 * Detect whether a line or segment is a document heading, title, or structural label
 * rather than an informative body sentence.
 * Guarantees that meaningful short body sentences are NOT removed.
 */
export function isDocumentHeading(text) {
  if (!text || typeof text !== "string") return false;
  const trimmed = text.trim();
  if (!trimmed) return false;

  // 1. Markdown headings: starts with #, ##, ###, etc.
  if (/^\s*#{1,6}\s+/.test(trimmed)) return true;

  // 2. Markdown table dividers / thematic breaks
  if (/^\s*[-=]{3,}\s*$/.test(trimmed)) return true;

  // 3. Short standalone section labels/headings (under 80 chars)
  if (trimmed.length < 80) {
    // Standalone standard academic section titles (e.g. "Abstract", "Abstract.", "1. Introduction", "Introduction:")
    if (/^\s*(?:\d+(\.\d+)*\.?\s+)?(?:abstract|introduction|background|methodology|methods|results|discussion|conclusion|conclusions|references|acknowledgments|table of contents|overview|related work)\b[.?!:]?$/i.test(trimmed)) {
      return true;
    }
    // Chapter / Section / Part labels (e.g. "Chapter 2", "Section 1: Threat Model")
    if (/^\s*(?:chapter|section|part)\s+\d+[:.]?\s*.*$/i.test(trimmed) && !/[a-z]{3,}\s+[a-z]{3,}\s+[a-z]{3,}\./i.test(trimmed)) {
      return true;
    }
    // Numbered section headings without terminal sentence punctuation: e.g. "1. System Architecture", "2.1 Threat Model"
    if (!/[.?!]$/.test(trimmed) && /^\s*\d+(\.\d+)*\.?\s+[A-Z][A-Za-z0-9\s\-:]{1,60}$/.test(trimmed)) {
      return true;
    }
  }

  return false;
}

/**
 * Tokenize plain text into distinct sentences with robust abbreviation handling,
 * Markdown heading filtering, and numbered list protection.
 */
export function tokenizeSentences(rawText) {
  if (!rawText || typeof rawText !== "string") return [];

  // Normalize line endings
  const normalized = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");
  const validParagraphs = [];

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if line is or starts with a heading
    if (/^\s*#{1,6}\s+/.test(trimmed)) {
      // Check if there is trailing body text after terminal punctuation on the same line
      const inlineMatch = trimmed.match(/^(\s*#{1,6}\s+[^.?!]+[.?!])\s+(.+)$/);
      if (inlineMatch && inlineMatch[2].length > 15) {
        validParagraphs.push(inlineMatch[2]);
      }
      continue;
    }

    if (isDocumentHeading(trimmed)) continue;

    validParagraphs.push(trimmed);
  }

  if (validParagraphs.length === 0) return [];

  const combined = validParagraphs.join(" ");

  // Protect common academic abbreviations, numbered lists (e.g. "1. "), single initials, and decimals
  let sanitized = combined
    .replace(/(^|\s)(\d+)\.\s+/g, "$1$2_LISTNUM_ ")
    .replace(/(\bet al)\./gi, "$1_DOT_")
    .replace(/(\be\.g)\./gi, "$1_DOT_")
    .replace(/(\bi\.e)\./gi, "$1_DOT_")
    .replace(/(\bFig)\./gi, "$1_DOT_")
    .replace(/(\bDr)\./gi, "$1_DOT_")
    .replace(/(\bProf)\./gi, "$1_DOT_")
    .replace(/(\bvs)\./gi, "$1_DOT_")
    .replace(/(\b[A-Z])\./g, "$1_DOT_")
    .replace(/(\d+)\.(\d+)/g, "$1_DECIMAL_$2");

  // Split on sentence boundaries: period, question mark, exclamation mark followed by whitespace or line break
  const rawSegments = sanitized.split(/(?<=[.?!])\s+/);

  const sentences = [];
  let sIndex = 1;

  for (let seg of rawSegments) {
    let restored = seg
      .replace(/_LISTNUM_/g, ".")
      .replace(/_DOT_/g, ".")
      .replace(/_DECIMAL_/g, ".")
      .trim();

    // Secondary check: if a segment is a heading that somehow slipped through, discard it
    if (isDocumentHeading(restored)) continue;

    if (restored.length > 15) {
      sentences.push({
        id: `S${sIndex}`,
        index: sIndex,
        text: restored,
        page: null // Plain text has no reliable PDF page coordinates
      });
      sIndex++;
    }
  }

  return sentences;
}

/**
 * Lightweight English Morphological Stemmer for Information Retrieval.
 * Handles plurals (-s, -es, -ies), verb tenses (-ed, -ing), and common derivational affixes
 * while strictly preserving short stems.
 */
export function stemWord(word) {
  if (!word || typeof word !== "string" || word.length < 3) return word;
  let w = word.toLowerCase();

  // 1. Plurals and basic S-endings
  if (w.endsWith("ies") && w.length > 4) {
    w = w.slice(0, -3) + "y";
  } else if (w.endsWith("sses")) {
    w = w.slice(0, -2);
  } else if (w.endsWith("es") && w.length > 4 && !/^[aeiou]/.test(w.slice(-3, -2))) {
    w = w.slice(0, -1);
  } else if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) {
    w = w.slice(0, -1);
  }

  // 2. Verb inflections -ing, -ed
  if (w.endsWith("ing") && w.length > 5) {
    w = w.slice(0, -3);
    if (w.endsWith("at") || w.endsWith("iz")) w += "e";
  } else if (w.endsWith("ed") && w.length > 4) {
    w = w.slice(0, -2);
    if (w.endsWith("at") || w.endsWith("iz")) w += "e";
  }

  // 3. Common derivational suffixes in technical texts
  if (w.endsWith("ational")) w = w.slice(0, -5) + "e";
  else if (w.endsWith("ation")) w = w.slice(0, -5) + "ate";
  else if (w.endsWith("tion")) w = w.slice(0, -4) + "t";
  else if (w.endsWith("ity")) w = w.slice(0, -3) + "e";

  return w;
}

/**
 * Normalize and tokenize text into words, removing stopwords, punctuation, and applying morphological stemming.
 */
export function tokenizeWords(text, { stem = true } = {}) {
  if (!text) return [];
  const rawWords = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2 && !ACADEMIC_STOPWORDS.has(w));

  if (!stem) return rawWords;
  return rawWords.map(w => stemWord(w));
}

/**
 * Compute Term Frequencies for a list of words
 */
function getTermFrequency(words) {
  const tf = {};
  for (let w of words) {
    tf[w] = (tf[w] || 0) + 1;
  }
  const total = words.length || 1;
  for (let w in tf) {
    tf[w] = tf[w] / total;
  }
  return tf;
}

/**
 * Calculate Cosine Similarity between two term-frequency/TF-IDF weight maps
 */
export function computeCosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let key in vecA) {
    normA += vecA[key] * vecA[key];
    if (vecB[key]) {
      dotProduct += vecA[key] * vecB[key];
    }
  }

  for (let key in vecB) {
    normB += vecB[key] * vecB[key];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Compute Document Corpus Statistics
 */
export function computeDocumentStatistics(documentSentences) {
  if (!documentSentences || documentSentences.length === 0) {
    return { sentenceCount: 0, wordCount: 0, vocabSize: 0, sparsity: "0%", avgSentenceLength: 0 };
  }

  let totalWords = 0;
  const vocab = new Set();
  let nonZeroTfIdfEntries = 0;

  documentSentences.forEach(s => {
    const rawWords = s.text.split(/\s+/).filter(Boolean);
    totalWords += rawWords.length;
    const cleanTokens = tokenizeWords(s.text);
    cleanTokens.forEach(t => {
      vocab.add(t);
      nonZeroTfIdfEntries++;
    });
  });

  const totalPossibleMatrixEntries = documentSentences.length * vocab.size;
  const sparsityVal = totalPossibleMatrixEntries > 0
    ? ((1 - (nonZeroTfIdfEntries / totalPossibleMatrixEntries)) * 100).toFixed(1)
    : "0.0";

  return {
    sentenceCount: documentSentences.length,
    wordCount: totalWords,
    vocabSize: vocab.size,
    sparsity: `${sparsityVal}%`,
    avgSentenceLength: Math.round(totalWords / documentSentences.length)
  };
}

/**
 * Real-time Query Term Analysis before running extraction
 */
export function analyzeQueryTerms(query, documentSentences) {
  if (!query || !documentSentences) return [];
  const queryTokens = tokenizeWords(query);
  const N = documentSentences.length;

  const docFreq = {};
  documentSentences.forEach(s => {
    const sTokens = new Set(tokenizeWords(s.text));
    sTokens.forEach(t => {
      docFreq[t] = (docFreq[t] || 0) + 1;
    });
  });

  return queryTokens.map(token => {
    const df = docFreq[token] || 0;
    const idf = Math.log((N + 1) / (df + 1)) + 1.0;
    return {
      term: token,
      frequencyInDoc: df,
      idf: Number(idf.toFixed(2)),
      status: df > 0 ? "Present in Corpus" : "Out of Vocabulary"
    };
  });
}

/**
 * Greedy MMR Selection Routine
 * Formula: MMR(S_i) = (1 - lambda) * Sim(Q, S_i) - lambda * max_{S_j in E} Sim(S_i, S_j)
 * At step 1 (E = empty): max_{S_j in empty} Sim(S_i, S_j) is strictly defined as 0.000.
 */
export function runGreedyMMR({
  candidates,
  targetCount = 5,
  mmrDiversity = 0.30
}) {
  if (!candidates || candidates.length === 0) return { selected: [], mmrLedger: [] };

  // Explicit parameter validation: reject out-of-bound or non-numeric MMR lambda
  if (typeof mmrDiversity !== 'number' || isNaN(mmrDiversity) || mmrDiversity < 0 || mmrDiversity > 1) {
    throw new RangeError(`Invalid MMR lambda (λ = ${mmrDiversity}). Must be in the interval [0.0, 1.0].`);
  }

  const selected = [];
  const candidatePool = [...candidates];
  const mmrLedger = [];

  const lambda = mmrDiversity;
  const relevanceWeight = 1 - lambda;
  const redundancyWeight = lambda;

  let stepNum = 1;
  while (selected.length < targetCount && candidatePool.length > 0) {
    let bestIdx = 0;
    let bestMMR = -Infinity;
    let bestRedundancy = 0;
    let bestRedundantWith = null;

    for (let i = 0; i < candidatePool.length; i++) {
      const candidate = candidatePool[i];

      let maxSimToSelected = 0.0;
      let matchedSentenceId = null;

      if (selected.length === 0) {
        // Step 1: E = empty, redundancy is strictly defined as 0.000
        maxSimToSelected = 0.0;
        matchedSentenceId = "None (E = ∅)";
      } else {
        // Step > 1: max similarity to already extracted sentences in E
        for (let sel of selected) {
          const sim = computeCosineSimilarity(candidate.vector, sel.vector);
          if (sim > maxSimToSelected) {
            maxSimToSelected = sim;
            matchedSentenceId = sel.id;
          }
        }
      }

      // MMR Score = (1 - lambda) * Relevance - lambda * Redundancy
      const mmrScore = (relevanceWeight * candidate.score) - (redundancyWeight * maxSimToSelected);

      if (mmrScore > bestMMR) {
        bestMMR = mmrScore;
        bestIdx = i;
        bestRedundancy = maxSimToSelected;
        bestRedundantWith = matchedSentenceId;
      }
    }

    const chosen = candidatePool.splice(bestIdx, 1)[0];
    const chosenWithAudit = {
      ...chosen,
      mmrStep: stepNum,
      mmrScore: Number(bestMMR.toFixed(3)),
      redundancyScore: Number(bestRedundancy.toFixed(3)),
      redundantWith: bestRedundantWith
    };

    selected.push(chosenWithAudit);
    mmrLedger.push({
      step: stepNum,
      sentenceId: chosen.id,
      page: chosen.page,
      relevanceScore: chosen.score,
      redundancyScore: Number(bestRedundancy.toFixed(3)),
      redundantWith: bestRedundantWith,
      mmrScore: Number(bestMMR.toFixed(3)),
      relevanceWeight: Number(relevanceWeight.toFixed(2)),
      redundancyWeight: Number(redundancyWeight.toFixed(2))
    });

    stepNum++;
  }

  return { selected, mmrLedger };
}

/**
 * Map summary length mode string or numeric input to target sentence count budget.
 * - 'Short' -> 3 sentences
 * - 'Medium' -> 5 sentences (default)
 * - 'Detailed' -> 8 sentences
 */
export function getTargetSentenceCount(lengthMode) {
  if (typeof lengthMode === 'number' && !isNaN(lengthMode) && lengthMode > 0) {
    return Math.round(lengthMode);
  }
  const mode = String(lengthMode || '').toLowerCase().trim();
  if (mode === 'short') return 3;
  if (mode === 'detailed') return 8;
  return 5; // Default: 'Medium'
}

/**
 * Core Extractive Summarization Function
 */
export function generateQueryFocusedSummary({
  documentSentences,
  query,
  lengthMode = "Medium", // "Short" (3), "Medium" (5), "Detailed" (8)
  targetSentenceCount,
  relevanceThreshold = 0.20,
  mmrDiversity = 0.30,
  rankingMetric = "cosine" // "cosine" | "bm25"
}) {
  const requestedTargetCount = (targetSentenceCount !== undefined && typeof targetSentenceCount === 'number' && !isNaN(targetSentenceCount) && targetSentenceCount > 0)
    ? Math.round(targetSentenceCount)
    : getTargetSentenceCount(lengthMode);

  // Explicit Parameter Validation: relevanceThreshold must be numeric and in [0, 1]
  if (typeof relevanceThreshold !== 'number' || isNaN(relevanceThreshold) || relevanceThreshold < 0 || relevanceThreshold > 1) {
    return {
      summarySentences: [],
      rankedScores: [],
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
      compressionRatio: "0%",
      processingTimeMs: 0,
      isThresholdMet: false,
      thresholdValue: relevanceThreshold,
      highestBelowScore: 0,
      highestBelowSentenceId: null,
      thresholdMessage: `Invalid relevance threshold (τ = ${relevanceThreshold}). Must be a valid numeric value in the interval [0.0, 1.0].`,
      parameterAudit: {
        query,
        lengthMode,
        summaryMode: lengthMode,
        targetSentenceCount: requestedTargetCount,
        requestedTargetCount,
        effectiveTargetCount: 0,
        relevanceThreshold,
        mmrLambda: mmrDiversity,
        rankingMetric,
        documentSentenceCount: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
        totalInputSentences: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
        eligibleCandidates: 0,
        eligibleCandidateCount: 0,
        extractedSentences: 0,
        extractedSentenceCount: 0,
        status: 'validation_error',
        error: 'invalid_relevance_threshold',
        timestamp: new Date().toISOString()
      }
    };
  }

  // Explicit Parameter Validation: mmrDiversity must be numeric and in [0, 1]
  if (typeof mmrDiversity !== 'number' || isNaN(mmrDiversity) || mmrDiversity < 0 || mmrDiversity > 1) {
    return {
      summarySentences: [],
      rankedScores: [],
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
      compressionRatio: "0%",
      processingTimeMs: 0,
      isThresholdMet: false,
      thresholdValue: relevanceThreshold,
      highestBelowScore: 0,
      highestBelowSentenceId: null,
      thresholdMessage: `Invalid MMR diversity lambda (λ = ${mmrDiversity}). Must be a valid numeric coefficient in the interval [0.0, 1.0].`,
      parameterAudit: {
        query,
        lengthMode,
        summaryMode: lengthMode,
        targetSentenceCount: requestedTargetCount,
        requestedTargetCount,
        effectiveTargetCount: 0,
        relevanceThreshold,
        mmrLambda: mmrDiversity,
        rankingMetric,
        documentSentenceCount: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
        totalInputSentences: documentSentences && Array.isArray(documentSentences) ? documentSentences.length : 0,
        eligibleCandidates: 0,
        eligibleCandidateCount: 0,
        extractedSentences: 0,
        extractedSentenceCount: 0,
        status: 'validation_error',
        error: 'invalid_mmr_lambda',
        timestamp: new Date().toISOString()
      }
    };
  }

  if (!documentSentences || !Array.isArray(documentSentences) || documentSentences.length === 0) {
    return {
      summarySentences: [],
      rankedScores: [],
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: 0,
      compressionRatio: "0%",
      processingTimeMs: 0,
      isThresholdMet: false,
      thresholdValue: relevanceThreshold,
      highestBelowScore: 0,
      highestBelowSentenceId: null,
      thresholdMessage: "Document contains no extractable sentences.",
      parameterAudit: {
        query,
        lengthMode,
        summaryMode: lengthMode,
        targetSentenceCount: requestedTargetCount,
        requestedTargetCount,
        effectiveTargetCount: 0,
        relevanceThreshold,
        mmrLambda: mmrDiversity,
        rankingMetric,
        documentSentenceCount: 0,
        totalInputSentences: 0,
        eligibleCandidates: 0,
        eligibleCandidateCount: 0,
        extractedSentences: 0,
        extractedSentenceCount: 0,
        status: 'validation_error',
        error: 'empty_document',
        timestamp: new Date().toISOString()
      }
    };
  }

  // Validate query: safely handle null, undefined, empty string, or whitespace-only
  if (query === null || query === undefined || typeof query !== 'string' || query.trim().length === 0) {
    return {
      summarySentences: [],
      rankedScores: [],
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: documentSentences.length,
      compressionRatio: "0%",
      processingTimeMs: 0,
      isThresholdMet: false,
      thresholdValue: relevanceThreshold,
      highestBelowScore: 0,
      highestBelowSentenceId: null,
      thresholdMessage: "Please provide a valid query to guide extractive summarization.",
      parameterAudit: {
        query,
        lengthMode,
        summaryMode: lengthMode,
        targetSentenceCount: requestedTargetCount,
        requestedTargetCount,
        effectiveTargetCount: 0,
        relevanceThreshold,
        mmrLambda: mmrDiversity,
        rankingMetric,
        documentSentenceCount: documentSentences.length,
        totalInputSentences: documentSentences.length,
        eligibleCandidates: 0,
        eligibleCandidateCount: 0,
        extractedSentences: 0,
        extractedSentenceCount: 0,
        status: 'validation_error',
        error: 'invalid_query',
        timestamp: new Date().toISOString()
      }
    };
  }

  const startTime = performance.now();
  const queryWords = tokenizeWords(query);

  if (queryWords.length === 0) {
    const rawTokens = query.toLowerCase().split(/\s+/).filter(w => w.length > 0);
    queryWords.push(...rawTokens);
  }

  if (queryWords.length === 0) {
    const endTime = performance.now();
    return {
      summarySentences: [],
      rankedScores: [],
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: documentSentences.length,
      compressionRatio: "0%",
      processingTimeMs: Math.round(endTime - startTime),
      isThresholdMet: false,
      thresholdValue: validThreshold,
      highestBelowScore: 0,
      highestBelowSentenceId: null,
      thresholdMessage: "Query contains no searchable terms."
    };
  }

  const N = documentSentences.length;

  // 1. Calculate Document Frequencies (DF) across sentences
  const docFrequencies = {};
  let totalDocTokens = 0;
  const sentenceWordLists = documentSentences.map(s => {
    const words = tokenizeWords(s.text);
    totalDocTokens += words.length;
    const unique = new Set(words);
    unique.forEach(w => {
      docFrequencies[w] = (docFrequencies[w] || 0) + 1;
    });
    return words;
  });

  const avgdl = totalDocTokens / Math.max(1, N);

  // 2. Compute IDF for all vocabulary
  const idf = {};
  for (let word in docFrequencies) {
    idf[word] = Math.log((N + 1) / (docFrequencies[word] + 1)) + 1.0;
  }

  // 3. Compute Query TF-IDF Vector
  const queryTF = getTermFrequency(queryWords);
  const queryVec = {};
  for (let w in queryTF) {
    queryVec[w] = queryTF[w] * (idf[w] || Math.log(N + 1) + 1.0);
  }

  // 4. Compute Sentence TF-IDF Vectors and Cosine / BM25 Scores
  const rankedSentences = documentSentences.map((s, idx) => {
    const words = sentenceWordLists[idx];
    const sTF = getTermFrequency(words);
    const sVec = {};
    for (let w in sTF) {
      sVec[w] = sTF[w] * (idf[w] || 1.0);
    }

    // Compute both Cosine and Okapi BM25 for every sentence
    const rawCosine = Number(computeCosineSimilarity(queryVec, sVec).toFixed(6));

    // Okapi BM25 implementation: k1 = 1.2, b = 0.75
    const k1 = 1.2;
    const b = 0.75;
    const docLen = words.length;
    let bm25Raw = 0;

    queryWords.forEach(qw => {
      if (words.includes(qw)) {
        const tfCount = words.filter(w => w === qw).length;
        const numerator = (idf[qw] || 1.2) * tfCount * (k1 + 1);
        const denominator = tfCount + k1 * (1 - b + b * (docLen / Math.max(1, avgdl)));
        bm25Raw += numerator / denominator;
      }
    });
    // Monotonic bounded transform for UI thresholds; this is not a probability.
    const rawBM25 = Number(bm25Raw.toFixed(6));
    const bm25Score = Number((bm25Raw / (1 + bm25Raw)).toFixed(6));
    const normalizedBM25 = bm25Score;

    const finalScore = rankingMetric === "bm25" ? bm25Score : rawCosine;

    const matchedTerms = [];
    queryWords.forEach(qw => {
      if (words.includes(qw)) {
        matchedTerms.push({
          term: qw,
          idfWeight: Number((idf[qw] || 1.5).toFixed(3)),
          inSentenceCount: words.filter(w => w === qw).length
        });
      }
    });

    return {
      id: s.id,
      index: s.index || (idx + 1),
      text: s.text, // Verbatim source sentence text guaranteed
      page: s.page ?? null, // Null when source pagination is unavailable
      score: finalScore,
      cosineScore: rawCosine,
      bm25Score: bm25Score,
      rawBM25: rawBM25,
      normalizedBM25: normalizedBM25,
      tokens: words,
      matchedTerms,
      vector: sVec
    };
  });

  // Filter candidates strictly meeting the user-configured relevance threshold
  const qualifyingCandidates = rankedSentences.filter(s => s.score >= relevanceThreshold);
  const sortedCandidates = [...qualifyingCandidates].sort((a, b) => b.score - a.score);

  // If NO candidate meets the threshold, do NOT fabricate or hallucinate.
  if (sortedCandidates.length === 0) {
    const highestBelowThreshold = [...rankedSentences].sort((a, b) => b.score - a.score)[0];
    const endTime = performance.now();
    const metricLabel = rankingMetric === "bm25" ? "BM25" : "Cosine";

    const candidateDiagnostics = rankedSentences.map(s => ({
      sentenceId: s.id,
      index: s.index,
      text: s.text,
      originalSentence: s.text,
      normalizedTokens: s.tokens,
      cosineSimilarity: s.cosineScore,
      rawBM25: s.rawBM25,
      normalizedBM25: s.normalizedBM25,
      bm25Score: s.bm25Score,
      thresholdValue: relevanceThreshold,
      relevanceScore: s.score,
      meetsThreshold: false,
      passedThreshold: false,
      thresholdDecision: `BELOW_THRESHOLD (${metricLabel} < ${relevanceThreshold})`,
      mmrRelevanceScore: Number(((1 - mmrDiversity) * s.score).toFixed(3)),
      mmrRedundancyScore: 0,
      redundancyScore: 0,
      redundantWith: 'None (E = ∅)',
      finalSelectionStatus: 'EXCLUDED_BY_THRESHOLD',
      exclusionReason: `Candidate relevance (${metricLabel}=${s.score}) is below user threshold τ = ${relevanceThreshold}`
    })).sort((a, b) => a.index - b.index);

    return {
      summarySentences: [],
      rankedScores: [...rankedSentences].sort((a, b) => b.score - a.score),
      candidateDiagnostics,
      mmrLedger: [],
      matchedKeywords: [],
      avgRelevance: 0,
      totalDocumentSentences: N,
      compressionRatio: "0%",
      processingTimeMs: Math.round(endTime - startTime),
      isThresholdMet: false,
      thresholdValue: relevanceThreshold,
      highestBelowScore: highestBelowThreshold ? highestBelowThreshold.score : 0,
      highestBelowSentenceId: highestBelowThreshold ? highestBelowThreshold.id : null,
      highestBelowSentenceText: highestBelowThreshold ? highestBelowThreshold.text : null,
      thresholdMessage: `No sentence in the document reached the relevance threshold (τ ≥ ${relevanceThreshold.toFixed(2)}). SOPHIA refuses to fabricate a summary.`,
      parameterAudit: {
        query: query.trim(),
        lengthMode,
        summaryMode: lengthMode,
        targetSentenceCount: requestedTargetCount,
        requestedTargetCount,
        effectiveTargetCount: 0,
        relevanceThreshold,
        mmrLambda: mmrDiversity,
        rankingMetric,
        documentSentenceCount: N,
        totalInputSentences: N,
        eligibleCandidates: 0,
        eligibleCandidateCount: 0,
        extractedSentences: 0,
        extractedSentenceCount: 0,
        status: 'threshold_unmet',
        highestCandidateScore: highestBelowThreshold ? highestBelowThreshold.score : 0,
        timestamp: new Date().toISOString()
      }
    };
  }

  // Target count based on length mode:
  // Requested budget: 3 for Short, 5 for Medium, 8 for Detailed.
  // Effective count: limited to eligible candidates when fewer than requested budget meet threshold.
  const eligibleCandidateCount = sortedCandidates.length;
  const effectiveTargetCount = Math.min(requestedTargetCount, eligibleCandidateCount);

  // Run Greedy MMR with rigorous initial redundancy definition (redundancy = 0.000 for E = empty)
  const { selected, mmrLedger } = runGreedyMMR({
    candidates: sortedCandidates,
    targetCount: effectiveTargetCount,
    mmrDiversity
  });

  // Restore chronological reading order of selected sentences (preserving narrative structure)
  const summarySentences = [...selected].sort((a, b) => a.index - b.index);

  // Aggregate matched keywords
  const keywordMap = {};
  summarySentences.forEach(s => {
    s.matchedTerms.forEach(mt => {
      keywordMap[mt.term] = (keywordMap[mt.term] || 0) + mt.inSentenceCount;
    });
  });

  const matchedKeywords = Object.entries(keywordMap)
    .map(([term, count]) => ({
      term,
      count,
      idfWeight: Number((idf[term] || 1.8).toFixed(2))
    }))
    .sort((a, b) => b.count - a.count);

  const avgRelevance = summarySentences.length > 0
    ? Number((summarySentences.reduce((acc, s) => acc + s.score, 0) / summarySentences.length).toFixed(3))
    : 0;

  // Build auditable candidate diagnostic ledger mapping every original sentence with all 11 fields
  const metricLabel = rankingMetric === "bm25" ? "BM25" : "Cosine";
  const selectedMap = new Map(selected.map(s => [s.id, s]));
  const candidateDiagnostics = rankedSentences.map(s => {
    const isSelected = selectedMap.has(s.id);
    const meetsThresh = s.score >= relevanceThreshold;
    let redundancyScore = 0;
    let redundantWith = null;

    if (isSelected) {
      const chosen = selectedMap.get(s.id);
      redundancyScore = chosen.redundancyScore;
      redundantWith = chosen.redundantWith;
    } else if (selected.length > 0) {
      // Calculate max redundancy against the selected summary set
      for (let sel of selected) {
        const sim = computeCosineSimilarity(s.vector, sel.vector);
        if (sim > redundancyScore) {
          redundancyScore = Number(sim.toFixed(3));
          redundantWith = sel.id;
        }
      }
    }

    let finalStatus = 'EXCLUDED_BY_THRESHOLD';
    let exclusionReason = `Candidate relevance (${metricLabel}=${s.score}) is below user threshold τ = ${relevanceThreshold}`;
    if (isSelected) {
      finalStatus = 'SELECTED';
      exclusionReason = null;
    } else if (meetsThresh) {
      finalStatus = 'EXCLUDED_BY_MMR_OR_LENGTH';
      exclusionReason = `Candidate qualified (${metricLabel}=${s.score} ≥ τ) but excluded by MMR redundancy or length budget limit (${requestedTargetCount} sentences)`;
    }

    return {
      sentenceId: s.id,
      index: s.index,
      text: s.text,
      originalSentence: s.text,
      normalizedTokens: s.tokens,
      cosineSimilarity: s.cosineScore,
      rawBM25: s.rawBM25,
      normalizedBM25: s.normalizedBM25,
      bm25Score: s.bm25Score,
      thresholdValue: relevanceThreshold,
      relevanceScore: s.score,
      meetsThreshold: meetsThresh,
      passedThreshold: meetsThresh,
      thresholdDecision: meetsThresh
        ? `QUALIFIED (${metricLabel} ≥ ${relevanceThreshold})`
        : `BELOW_THRESHOLD (${metricLabel} < ${relevanceThreshold})`,
      mmrRelevanceScore: Number(((1 - mmrDiversity) * s.score).toFixed(3)),
      mmrRedundancyScore: redundancyScore,
      redundancyScore,
      redundantWith: redundantWith || (selected.length === 0 ? 'None (E = ∅)' : 'N/A'),
      finalSelectionStatus: finalStatus,
      exclusionReason
    };
  }).sort((a, b) => a.index - b.index);

  const endTime = performance.now();
  const processingTimeMs = Math.round(endTime - startTime);

  return {
    summarySentences,
    rankedScores: [...rankedSentences].sort((a, b) => b.score - a.score),
    candidateDiagnostics,
    mmrLedger,
    matchedKeywords,
    avgRelevance,
    totalDocumentSentences: N,
    compressionRatio: `${(((N - summarySentences.length) / N) * 100).toFixed(1)}%`,
    processingTimeMs,
    isThresholdMet: true,
    thresholdValue: relevanceThreshold,
    mmrLambda: mmrDiversity,
    relevanceWeight: Number((1 - mmrDiversity).toFixed(2)),
    redundancyWeight: Number(mmrDiversity.toFixed(2)),
    rankingMetric,
    lengthMode,
    targetSentenceCount: requestedTargetCount,
    requestedTargetCount,
    effectiveTargetCount,
    eligibleCandidateCount,
    parameterAudit: {
      query: query.trim(),
      lengthMode,
      summaryMode: lengthMode,
      targetSentenceCount: requestedTargetCount,
      requestedTargetCount,
      effectiveTargetCount,
      relevanceThreshold,
      mmrLambda: mmrDiversity,
      relevanceWeight: Number((1 - mmrDiversity).toFixed(2)),
      redundancyWeight: Number(mmrDiversity.toFixed(2)),
      rankingMetric,
      documentSentenceCount: N,
      totalInputSentences: N,
      eligibleCandidates: eligibleCandidateCount,
      eligibleCandidateCount,
      extractedSentences: summarySentences.length,
      extractedSentenceCount: summarySentences.length,
      status: 'reproducible_success',
      timestamp: new Date().toISOString()
    }
  };
}

/**
 * Enhanced ROUGE calculator with exact token alignment indices for visual diffing
 */
export function calculateRougeMetrics(summaryText, referenceText) {
  const sumTokens = tokenizeWords(summaryText);
  const refTokens = tokenizeWords(referenceText);

  if (sumTokens.length === 0 || refTokens.length === 0) {
    return {
      rouge1: { precision: 0, recall: 0, f1: 0, overlap: 0, candidateTokens: sumTokens.length, referenceTokens: refTokens.length },
      rouge2: { precision: 0, recall: 0, f1: 0, overlap: 0, candidateTokens: 0, referenceTokens: 0 },
      rougeL: { precision: 0, recall: 0, f1: 0, lcsLength: 0 },
      matchingUnigrams: [],
      matchingBigrams: []
    };
  }

  // 1. ROUGE-1 (Unigrams)
  const sum1 = {};
  sumTokens.forEach(t => sum1[t] = (sum1[t] || 0) + 1);
  const ref1 = {};
  refTokens.forEach(t => ref1[t] = (ref1[t] || 0) + 1);

  let overlap1 = 0;
  const matchingUnigrams = [];
  for (let t in sum1) {
    if (ref1[t]) {
      const matchCount = Math.min(sum1[t], ref1[t]);
      overlap1 += matchCount;
      matchingUnigrams.push(t);
    }
  }

  const p1 = overlap1 / sumTokens.length;
  const r1 = overlap1 / refTokens.length;
  const f1_1 = (p1 + r1 > 0) ? (2 * p1 * r1) / (p1 + r1) : 0;

  // 2. ROUGE-2 (Bigrams)
  const getBigrams = (tokens) => {
    const bg = {};
    for (let i = 0; i < tokens.length - 1; i++) {
      const b = `${tokens[i]} ${tokens[i + 1]}`;
      bg[b] = (bg[b] || 0) + 1;
    }
    return bg;
  };

  const sum2 = getBigrams(sumTokens);
  const ref2 = getBigrams(refTokens);
  const totalSum2 = Math.max(1, sumTokens.length - 1);
  const totalRef2 = Math.max(1, refTokens.length - 1);

  let overlap2 = 0;
  const matchingBigrams = [];
  for (let b in sum2) {
    if (ref2[b]) {
      overlap2 += Math.min(sum2[b], ref2[b]);
      matchingBigrams.push(b);
    }
  }

  const p2 = overlap2 / totalSum2;
  const r2 = overlap2 / totalRef2;
  const f1_2 = (p2 + r2 > 0) ? (2 * p2 * r2) / (p2 + r2) : 0;

  // 3. ROUGE-L (Longest Common Subsequence) via memory-efficient two-row DP
  function lcsLength(arr1, arr2) {
    const m = arr1.length;
    const n = arr2.length;
    if (m === 0 || n === 0) return 0;

    // Use shorter array for columns to guarantee O(min(m, n)) space
    const shortArr = m <= n ? arr1 : arr2;
    const longArr = m <= n ? arr2 : arr1;
    const sLen = shortArr.length;
    const lLen = longArr.length;

    let prev = new Uint32Array(sLen + 1);
    let curr = new Uint32Array(sLen + 1);

    for (let i = 1; i <= lLen; i++) {
      const longItem = longArr[i - 1];
      for (let j = 1; j <= sLen; j++) {
        if (longItem === shortArr[j - 1]) {
          curr[j] = prev[j - 1] + 1;
        } else {
          curr[j] = Math.max(prev[j], curr[j - 1]);
        }
      }
      // Swap rows
      const temp = prev;
      prev = curr;
      curr = temp;
      curr.fill(0);
    }
    return prev[sLen];
  }

  const lcs = lcsLength(sumTokens, refTokens);
  const pL = lcs / sumTokens.length;
  const rL = lcs / refTokens.length;
  const f1_L = (pL + rL > 0) ? (2 * pL * rL) / (pL + rL) : 0;

  return {
    rouge1: {
      precision: Number(p1.toFixed(3)),
      recall: Number(r1.toFixed(3)),
      f1: Number(f1_1.toFixed(3)),
      overlap: overlap1,
      candidateTokens: sumTokens.length,
      referenceTokens: refTokens.length
    },
    rouge2: {
      precision: Number(p2.toFixed(3)),
      recall: Number(r2.toFixed(3)),
      f1: Number(f1_2.toFixed(3)),
      overlap: overlap2,
      candidateTokens: totalSum2,
      referenceTokens: totalRef2
    },
    rougeL: {
      precision: Number(pL.toFixed(3)),
      recall: Number(rL.toFixed(3)),
      f1: Number(f1_L.toFixed(3)),
      lcsLength: lcs
    },
    matchingUnigrams,
    matchingBigrams
  };
}
