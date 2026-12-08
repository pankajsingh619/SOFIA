import assert from 'node:assert/strict';
import {
  calculateRougeMetrics,
  tokenizeWords,
  runGreedyMMR,
  generateQueryFocusedSummary
} from '../src/services/nlpEngine.js';

// =========================================================================
// 1. INDEPENDENT CANONICAL REFERENCE IMPLEMENTATION OF LCS & ROUGE-L
// =========================================================================
function canonicalLCS(seq1, seq2) {
  const m = seq1.length;
  const n = seq2.length;
  if (m === 0 || n === 0) return 0;
  
  // Full 2D Dynamic Programming table (standard textbook algorithm)
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (seq1[i - 1] === seq2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}

function canonicalRougeL(candidateTokens, referenceTokens) {
  if (!candidateTokens?.length || !referenceTokens?.length) {
    return { precision: 0, recall: 0, f1: 0, lcsLength: 0 };
  }
  const lcs = canonicalLCS(candidateTokens, referenceTokens);
  const precision = lcs / candidateTokens.length;
  const recall = lcs / referenceTokens.length;
  const f1 = (precision + recall > 0) ? (2 * precision * recall) / (precision + recall) : 0;
  return { precision, recall, f1, lcsLength: lcs };
}

// =========================================================================
// 2. ROUGE-L VERIFICATION SUITE
// =========================================================================
console.log('\n--- 1. ROUGE-L ALGORITHMIC REGRESSION VS INDEPENDENT REFERENCE ---');

// Case A: Identical Sequences (160, 500, 2000 tokens)
for (const size of [160, 500, 2000]) {
  const tokens = Array.from({ length: size }, (_, i) => `word${i}`);
  const text = tokens.join(' ');
  const actual = calculateRougeMetrics(text, text);
  const expected = canonicalRougeL(tokens, tokens);
  
  assert.equal(actual.rougeL.lcsLength, expected.lcsLength, `LCS size ${size} must match`);
  assert.equal(actual.rougeL.lcsLength, size);
  assert.equal(actual.rougeL.precision, 1.0);
  assert.equal(actual.rougeL.recall, 1.0);
  assert.equal(actual.rougeL.f1, 1.0);
  console.log(`✔ Identical ${size} tokens: LCS=${actual.rougeL.lcsLength}, F1=${actual.rougeL.f1.toFixed(3)} (Matches canonical DP)`);
}

// Case B: Reversed Sequences
{
  const textA = "alpha beta gamma delta epsilon zeta eta theta iota kappa";
  const textB = "kappa iota theta eta zeta epsilon delta gamma beta alpha";
  const tokensA = tokenizeWords(textA);
  const tokensB = tokenizeWords(textB);
  
  const actual = calculateRougeMetrics(textA, textB);
  const expected = canonicalRougeL(tokensA, tokensB);
  assert.equal(actual.rougeL.lcsLength, expected.lcsLength);
  assert.equal(actual.rougeL.lcsLength, 1, 'Reversed distinct tokens LCS is exactly 1');
  console.log(`✔ Reversed sequences: LCS=${actual.rougeL.lcsLength}, Canonical=${expected.lcsLength}`);
}

// Case C: Partially Overlapping Sequences
{
  const textA = "deep neural networks revolutionize clinical radiology and hospital triage workflows";
  const textB = "recent advances in deep neural networks improve clinical radiology workflows significantly";
  const tokensA = tokenizeWords(textA);
  const tokensB = tokenizeWords(textB);
  
  const actual = calculateRougeMetrics(textA, textB);
  const expected = canonicalRougeL(tokensA, tokensB);
  assert.equal(actual.rougeL.lcsLength, expected.lcsLength);
  console.log(`✔ Partially overlapping: LCS=${actual.rougeL.lcsLength}, Canonical=${expected.lcsLength}, F1=${actual.rougeL.f1}`);
}

// Case D: Disjoint Sequences
{
  const textA = "apple banana cherry date elderberry";
  const textB = "quantum chromodynamics fermion gluon boson";
  const actual = calculateRougeMetrics(textA, textB);
  assert.equal(actual.rougeL.lcsLength, 0);
  assert.equal(actual.rougeL.f1, 0.0);
  console.log(`✔ Disjoint sequences: LCS=0, F1=0.000`);
}

// Case E: Empty Sequences
{
  assert.equal(calculateRougeMetrics("", "valid text").rougeL.lcsLength, 0);
  assert.equal(calculateRougeMetrics("valid text", "").rougeL.lcsLength, 0);
  assert.equal(calculateRougeMetrics("", "").rougeL.lcsLength, 0);
  console.log(`✔ Empty candidate and reference handle safely with zero metrics`);
}

// =========================================================================
// 3. MMR VERIFICATION SUITE
// =========================================================================
console.log('\n--- 2. MMR MATHEMATICAL & SELECTION VERIFICATION SUITE ---');

// Mock candidates with known vectors and scores
const candidates = [
  {
    id: 'S1',
    text: 'Deep learning detects pulmonary nodules in chest radiography.',
    score: 0.95,
    vector: { deep: 0.5, learning: 0.5, nodules: 0.5, radiology: 0.5 },
    index: 1,
    matchedTerms: []
  },
  {
    id: 'S2',
    text: 'Deep learning detects pulmonary nodules in chest radiography.', // Identical vector
    score: 0.95,
    vector: { deep: 0.5, learning: 0.5, nodules: 0.5, radiology: 0.5 },
    index: 2,
    matchedTerms: []
  },
  {
    id: 'S3',
    text: 'Deep learning detects early pulmonary nodules in chest radiography scans.', // Near identical
    score: 0.92,
    vector: { deep: 0.48, learning: 0.48, nodules: 0.48, radiology: 0.48, scans: 0.28 },
    index: 3,
    matchedTerms: []
  },
  {
    id: 'S4',
    text: 'Recurrent neural networks predict sepsis onset in clinical telemetry.',
    score: 0.75,
    vector: { recurrent: 0.5, neural: 0.5, sepsis: 0.5, telemetry: 0.5 },
    index: 4,
    matchedTerms: []
  },
  {
    id: 'S5',
    text: 'Hospital administrative records track patient demographics and billing.',
    score: 0.60,
    vector: { hospital: 0.5, billing: 0.5, records: 0.5, demographics: 0.5 },
    index: 5,
    matchedTerms: []
  }
];

// Test Case A: Lambda = 0.0 (Pure Relevance)
{
  const result = runGreedyMMR({
    candidates: [...candidates],
    targetCount: 3,
    mmrDiversity: 0.0
  });
  
  const selectedIds = result.selected.map(s => s.id);
  console.log(`✔ MMR λ=0.0 (Pure relevance) selected IDs:`, selectedIds);
  // Pure relevance selects S1, S2 (exact duplicate), and S3 because redundancy penalty is 0!
  assert.deepEqual(selectedIds, ['S1', 'S2', 'S3'], 'λ=0.0 must select top relevance regardless of duplication');
}

// Test Case B: Lambda = 1.0 (Maximum Diversity)
{
  const result = runGreedyMMR({
    candidates: [...candidates],
    targetCount: 3,
    mmrDiversity: 1.0
  });
  
  const selectedIds = result.selected.map(s => s.id);
  console.log(`✔ MMR λ=1.0 (Maximum diversity) selected IDs:`, selectedIds);
  assert.equal(selectedIds[0], 'S1', 'Step 1 must select top candidate S1');
  // In step 2, S2 has redundancy 1.0 with S1, giving score = -1.0. S4 has redundancy 0 with S1, giving score = 0.
  // Therefore S4 must be selected over S2!
  assert.ok(!selectedIds.includes('S2'), 'Duplicate S2 must be rejected under λ=1.0');
  assert.equal(selectedIds[1], 'S4', 'Step 2 must select diverse candidate S4');
  assert.equal(result.mmrLedger[0].redundancyScore, 0.0, 'Step 1 redundancy is strictly 0.000');
  assert.equal(result.mmrLedger[0].redundantWith, 'None (E = ∅)');
}

// Test Case C: Lambda = 0.30 (Academic Default)
{
  const result = runGreedyMMR({
    candidates: [...candidates],
    targetCount: 3,
    mmrDiversity: 0.30
  });
  
  const selectedIds = result.selected.map(s => s.id);
  console.log(`✔ MMR λ=0.30 (Standard) selected IDs:`, selectedIds);
  assert.equal(selectedIds[0], 'S1');
  assert.equal(result.mmrLedger[0].redundancyScore, 0.0);
}

// Test Case D: Invalid Bounds Throw RangeError
{
  assert.throws(() => runGreedyMMR({
    candidates: [...candidates],
    targetCount: 2,
    mmrDiversity: -0.1
  }), RangeError);

  assert.throws(() => runGreedyMMR({
    candidates: [...candidates],
    targetCount: 2,
    mmrDiversity: 1.5
  }), RangeError);
  console.log(`✔ Invalid lambda bounds (-0.1, 1.5) throw RangeError without silent clamping`);
}

// =========================================================================
// 4. REPRODUCIBILITY & PARAMETER AUDIT VERIFICATION
// =========================================================================
console.log('\n--- 3. REPRODUCIBILITY & PARAMETER AUDIT VERIFICATION ---');
{
  const sampleSentences = [
    { id: 'S1', text: 'Artificial intelligence transforms diagnostic radiology imaging.', page: 1, index: 1 },
    { id: 'S2', text: 'Convolutional neural networks detect pulmonary nodules.', page: 1, index: 2 },
    { id: 'S3', text: 'Electronic health records predict sepsis onset in hospitals.', page: 2, index: 3 }
  ];

  const summary = generateQueryFocusedSummary({
    documentSentences: sampleSentences,
    query: 'artificial intelligence radiology',
    lengthMode: 'Short',
    relevanceThreshold: 0.0,
    mmrLambda: 0.30,
    rankingMetric: 'cosine'
  });

  const audit = summary.parameterAudit;
  assert.ok(audit, 'parameterAudit object present');
  assert.equal(audit.status, 'reproducible_success');
  assert.equal(audit.query, 'artificial intelligence radiology');
  assert.equal(audit.lengthMode, 'Short');
  assert.equal(audit.targetSentenceCount, 3);
  assert.equal(audit.relevanceThreshold, 0.0);
  assert.equal(audit.mmrLambda, 0.30);
  assert.equal(audit.relevanceWeight, 0.70);
  assert.equal(audit.redundancyWeight, 0.30);
  assert.equal(audit.rankingMetric, 'cosine');
  assert.equal(audit.totalInputSentences, 3);
  assert.ok(Date.parse(audit.timestamp) > 0, 'Timestamp is valid ISO date');
  console.log('✔ Parameter audit block verified:', audit);
}

console.log('\n>>> ALL ROUGE-L, MMR, AND REPRODUCIBILITY CHECKS PASSED <<<');
