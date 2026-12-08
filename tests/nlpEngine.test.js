import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tokenizeSentences,
  isDocumentHeading,
  computeCosineSimilarity,
  generateQueryFocusedSummary,
  calculateRougeMetrics,
  runGreedyMMR,
  stemWord,
  getTargetSentenceCount
} from '../src/services/nlpEngine.js';
import { HUMAN_REFERENCE_SUMMARIES } from '../src/data/mockData.js';

test('tokenizeSentences preserves sentence text and does not invent page numbers', () => {
  const result = tokenizeSentences('Dr. Smith studies AI. It helps clinicians.');
  assert.equal(result.length, 2);
  assert.equal(result[0].text, 'Dr. Smith studies AI.');
  assert.equal(result[0].page, null);
  assert.equal(result[1].page, null);
});

test('cosine similarity returns zero for empty vectors and one for identical vectors', () => {
  assert.equal(computeCosineSimilarity({}, { ai: 1 }), 0);
  assert.equal(computeCosineSimilarity({ ai: 1 }, { ai: 1 }), 1);
  assert.equal(computeCosineSimilarity({}, {}), 0);
});

test('ROUGE-L LCS handles sequences of 160 tokens without truncation (LCS=160, F1=1)', () => {
  const text160 = Array.from({ length: 160 }, (_, i) => `token${i}`).join(' ');
  const res160 = calculateRougeMetrics(text160, text160);
  assert.equal(res160.rougeL.lcsLength, 160);
  assert.equal(res160.rougeL.precision, 1);
  assert.equal(res160.rougeL.recall, 1);
  assert.equal(res160.rougeL.f1, 1);
});

test('ROUGE-L LCS handles identical 500-token sequences with F1 = 1', () => {
  const text500 = Array.from({ length: 500 }, (_, i) => `word${i}`).join(' ');
  const res500 = calculateRougeMetrics(text500, text500);
  assert.equal(res500.rougeL.lcsLength, 500);
  assert.equal(res500.rougeL.precision, 1);
  assert.equal(res500.rougeL.recall, 1);
  assert.equal(res500.rougeL.f1, 1);
});

test('ROUGE-L LCS handles 2,000-token sequences efficiently with LCS=2000 and F1 = 1', () => {
  const text2000 = Array.from({ length: 2000 }, (_, i) => `term${i}`).join(' ');
  const res2000 = calculateRougeMetrics(text2000, text2000);
  assert.equal(res2000.rougeL.lcsLength, 2000);
  assert.equal(res2000.rougeL.precision, 1);
  assert.equal(res2000.rougeL.recall, 1);
  assert.equal(res2000.rougeL.f1, 1);
});

test('ROUGE-L LCS returns 0 for completely different token sequences', () => {
  const seqA = 'alpha beta gamma delta epsilon zeta eta theta iota kappa';
  const seqB = 'monday tuesday wednesday thursday friday saturday sunday';
  const resDiff = calculateRougeMetrics(seqA, seqB);
  assert.equal(resDiff.rougeL.lcsLength, 0);
  assert.equal(resDiff.rougeL.precision, 0);
  assert.equal(resDiff.rougeL.recall, 0);
  assert.equal(resDiff.rougeL.f1, 0);
});

test('ROUGE returns safe zero metrics for empty candidate and reference inputs', () => {
  const resEmpty = calculateRougeMetrics('', '');
  assert.equal(resEmpty.rouge1.f1, 0);
  assert.equal(resEmpty.rouge2.f1, 0);
  assert.equal(resEmpty.rougeL.f1, 0);
  assert.equal(resEmpty.rougeL.lcsLength, 0);
});

test('summarizer safely handles null, undefined, empty, and whitespace queries with explicit error', () => {
  const doc = tokenizeSentences('Neural networks detect medical anomalies with high accuracy. Clinical decision support systems reduce errors.');
  
  // Null query
  const resNull = generateQueryFocusedSummary({ documentSentences: doc, query: null });
  assert.equal(resNull.summarySentences.length, 0);
  assert.equal(resNull.isThresholdMet, false);
  assert.ok(resNull.thresholdMessage.includes('valid query'));
  assert.equal(resNull.parameterAudit.status, 'validation_error');

  // Undefined query
  const resUndef = generateQueryFocusedSummary({ documentSentences: doc, query: undefined });
  assert.equal(resUndef.summarySentences.length, 0);
  assert.equal(resUndef.isThresholdMet, false);

  // Empty string query
  const resEmpty = generateQueryFocusedSummary({ documentSentences: doc, query: '' });
  assert.equal(resEmpty.summarySentences.length, 0);
  assert.equal(resEmpty.isThresholdMet, false);

  // Whitespace-only query
  const resWs = generateQueryFocusedSummary({ documentSentences: doc, query: '   \t  \n  ' });
  assert.equal(resWs.summarySentences.length, 0);
  assert.equal(resWs.isThresholdMet, false);
});

test('summarizer safely handles empty or null documentSentences', () => {
  const resEmptyDoc = generateQueryFocusedSummary({ documentSentences: [], query: 'neural networks' });
  assert.equal(resEmptyDoc.summarySentences.length, 0);
  assert.equal(resEmptyDoc.isThresholdMet, false);
  assert.equal(resEmptyDoc.thresholdMessage, 'Document contains no extractable sentences.');

  const resNullDoc = generateQueryFocusedSummary({ documentSentences: null, query: 'neural networks' });
  assert.equal(resNullDoc.summarySentences.length, 0);
  assert.equal(resNullDoc.isThresholdMet, false);
});

test('summarizer reports explicit validation errors for invalid MMR lambda without silent clamping', () => {
  const doc = tokenizeSentences('Convolutional networks analyze radiographic scans. Vision transformers segment tissue.');
  
  // Negative lambda rejected with explicit error
  const resNeg = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'convolutional networks scans',
    mmrDiversity: -0.5,
    relevanceThreshold: 0
  });
  assert.equal(resNeg.isThresholdMet, false);
  assert.ok(resNeg.thresholdMessage.includes('Invalid MMR diversity lambda'));
  assert.equal(resNeg.parameterAudit.status, 'validation_error');

  // Excess lambda > 1 rejected with explicit error
  const resHigh = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'convolutional networks scans',
    mmrDiversity: 1.5,
    relevanceThreshold: 0
  });
  assert.equal(resHigh.isThresholdMet, false);
  assert.ok(resHigh.thresholdMessage.includes('Invalid MMR diversity lambda'));
  assert.equal(resHigh.parameterAudit.status, 'validation_error');

  // Non-numeric lambda rejected
  const resNaN = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'convolutional networks scans',
    mmrDiversity: NaN,
    relevanceThreshold: 0
  });
  assert.equal(resNaN.isThresholdMet, false);
  assert.ok(resNaN.thresholdMessage.includes('Invalid MMR diversity lambda'));
});

test('summarizer reports explicit validation errors for invalid relevance thresholds without silent clamping', () => {
  const doc = tokenizeSentences('Deep learning algorithms predict acute kidney injury. Electronic records supply physiological signals.');
  
  // Negative threshold rejected with explicit error
  const resNegThresh = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'deep learning algorithms',
    relevanceThreshold: -0.8
  });
  assert.equal(resNegThresh.isThresholdMet, false);
  assert.ok(resNegThresh.thresholdMessage.includes('Invalid relevance threshold'));
  assert.equal(resNegThresh.parameterAudit.status, 'validation_error');

  // High threshold > 1 rejected with explicit error
  const resHighThresh = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'deep learning algorithms',
    relevanceThreshold: 2.4
  });
  assert.equal(resHighThresh.isThresholdMet, false);
  assert.ok(resHighThresh.thresholdMessage.includes('Invalid relevance threshold'));
});

test('summarizer evaluates exact MMR lambda values of 0, 0.3, and 1 with exact weight balances', () => {
  const doc = tokenizeSentences('Convolutional networks analyze radiographic scans. Vision transformers segment tissue. Medical triage reduces latency.');
  const query = 'convolutional networks scans';

  // Lambda = 0: Pure relevance (1.00 relevance, 0.00 redundancy)
  const res0 = generateQueryFocusedSummary({ documentSentences: doc, query, mmrDiversity: 0, relevanceThreshold: 0 });
  assert.equal(res0.mmrLambda, 0);
  assert.equal(res0.relevanceWeight, 1);
  assert.equal(res0.redundancyWeight, 0);
  assert.equal(res0.mmrLedger[0].redundancyScore, 0);

  // Lambda = 0.3: Standard balance (0.70 relevance, 0.30 redundancy)
  const res03 = generateQueryFocusedSummary({ documentSentences: doc, query, mmrDiversity: 0.30, relevanceThreshold: 0 });
  assert.equal(res03.mmrLambda, 0.30);
  assert.equal(res03.relevanceWeight, 0.70);
  assert.equal(res03.redundancyWeight, 0.30);
  assert.equal(res03.mmrLedger[0].redundancyScore, 0);

  // Lambda = 1: Maximum diversity (0.00 relevance, 1.00 redundancy)
  const res1 = generateQueryFocusedSummary({ documentSentences: doc, query, mmrDiversity: 1.0, relevanceThreshold: 0 });
  assert.equal(res1.mmrLambda, 1.0);
  assert.equal(res1.relevanceWeight, 0);
  assert.equal(res1.redundancyWeight, 1);
  assert.equal(res1.mmrLedger[0].redundancyScore, 0);
  assert.equal(res1.mmrLedger[0].redundantWith, 'None (E = ∅)');
});

test('runGreedyMMR throws RangeError on invalid lambda and strictly defines step 1 redundancy as 0.000', () => {
  const candidates = [
    { id: 'S1', score: 0.9, vector: { ai: 1, medicine: 1 } },
    { id: 'S2', score: 0.85, vector: { ai: 1, diagnosis: 1 } }
  ];
  
  // Valid call: step 1 redundancy is strictly 0
  const { selected, mmrLedger } = runGreedyMMR({ candidates, targetCount: 2, mmrDiversity: 0.30 });
  assert.equal(selected.length, 2);
  assert.equal(mmrLedger[0].redundancyScore, 0);
  assert.equal(mmrLedger[0].redundantWith, 'None (E = ∅)');

  // Out of range call throws RangeError
  assert.throws(() => {
    runGreedyMMR({ candidates, targetCount: 2, mmrDiversity: -0.2 });
  }, RangeError);
  assert.throws(() => {
    runGreedyMMR({ candidates, targetCount: 2, mmrDiversity: 1.5 });
  }, RangeError);
});

test('pasted text tokenization retains page: null across all sentence tokens', () => {
  const pasted = 'First sentence of user excerpt. Second sentence discusses hospital workflows.';
  const sentences = tokenizeSentences(pasted);
  assert.equal(sentences.length, 2);
  for (const s of sentences) {
    assert.strictEqual(s.page, null);
  }
});

test('reference-document matching verifies exact document ID matching and explicit benchmark mapping', () => {
  // Exact document ID matching
  const doc01Refs = HUMAN_REFERENCE_SUMMARIES.filter(r => r.docId === 'doc-01');
  assert.ok(doc01Refs.length > 0);
  for (const ref of doc01Refs) {
    assert.equal(ref.docId, 'doc-01');
  }

  // Non-matching document returns 0 preloaded references
  const customDocRefs = HUMAN_REFERENCE_SUMMARIES.filter(r => r.docId === 'custom-upload-999');
  assert.equal(customDocRefs.length, 0);

  // Exact benchmark query match
  const query = 'Explain the applications of artificial intelligence in healthcare';
  const matched = doc01Refs.filter(r => r.query.toLowerCase().trim() === query.toLowerCase().trim());
  assert.equal(matched.length, 2);
  assert.ok(matched[0].id.includes('ref-expert'));

  // Unmatched query returns 0 exact benchmark matches
  const unmatchedQuery = 'What is the speed of light in vacuum?';
  const noMatches = doc01Refs.filter(r => r.query.toLowerCase().trim() === unmatchedQuery.toLowerCase().trim());
  assert.equal(noMatches.length, 0);
});

test('dynamic sentence ID display reflects actual extracted sentences and logs parameter audit', () => {
  const doc = tokenizeSentences('Artificial intelligence improves diagnostic accuracy in radiology. Clinicians review automated findings.');
  const summary = generateQueryFocusedSummary({
    documentSentences: doc,
    query: 'artificial intelligence diagnostic radiology',
    relevanceThreshold: 0,
    lengthMode: 'Short'
  });
  assert.ok(summary.summarySentences.length > 0);
  const ids = summary.summarySentences.map(s => s.id);
  assert.ok(ids.includes('S1') || ids.includes('S2'));
  const idString = ids.join(', ');
  assert.ok(idString.startsWith('S'));

  // Verify reproducibility parameter audit
  assert.ok(summary.parameterAudit);
  assert.equal(summary.parameterAudit.status, 'reproducible_success');
  assert.equal(summary.parameterAudit.relevanceThreshold, 0);
  assert.equal(summary.parameterAudit.mmrLambda, 0.30);
  assert.ok(summary.parameterAudit.timestamp);
});

// ============================================================================
// Formal Regression Test Suite (Tests A through H & Candidate Diagnostics)
// ============================================================================

test('Test A: Heading exclusion removes Markdown and structural headings while preserving short body sentences', () => {
  // 1. Definite headings (must return true)
  assert.equal(isDocumentHeading('# Cybersecurity and Data Privacy 1.'), true);
  assert.equal(isDocumentHeading('# Cybersecurity and Data Privacy'), true);
  assert.equal(isDocumentHeading('## 1. Introduction & Background'), true);
  assert.equal(isDocumentHeading('### Section 3: Methodology'), true);
  assert.equal(isDocumentHeading('---'), true);
  assert.equal(isDocumentHeading('====='), true);
  assert.equal(isDocumentHeading('Abstract'), true);
  assert.equal(isDocumentHeading('Abstract.'), true);
  assert.equal(isDocumentHeading('1. Introduction'), true);
  assert.equal(isDocumentHeading('1. Introduction.'), true);
  assert.equal(isDocumentHeading('Section 1: Threat Model'), true);
  assert.equal(isDocumentHeading('Chapter 2'), true);

  // 2. Meaningful short body sentences (must return false - NEVER discard)
  assert.equal(isDocumentHeading('Data encryption is essential.'), false);
  assert.equal(isDocumentHeading('Firewalls block unauthorized traffic.'), false);
  assert.equal(isDocumentHeading('Zero trust requires verification.'), false);
  assert.equal(isDocumentHeading('Phishing attacks deceive users.'), false);
  assert.equal(isDocumentHeading('1. Phishing attacks deceive users into providing confidential credentials, undermining defenses.'), false);
  assert.equal(isDocumentHeading('Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.'), false);

  // 3. Document tokenization integration: headings excluded, numbered body lines preserved
  const docWithHeadings = `# Cybersecurity and Data Privacy 1.
## Section 1: Overview
Data encryption is essential.
Firewalls block unauthorized traffic.
### Section 2: Account Practices
1. Phishing attacks deceive users into providing confidential credentials, undermining defenses.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
Multi-factor authentication verifies user identity using independent credentials.`;

  const sentences = tokenizeSentences(docWithHeadings);
  assert.equal(sentences.length, 5);
  for (const s of sentences) {
    assert.ok(!s.text.includes('# Cybersecurity and Data Privacy'), `Heading must not appear in sentence: ${s.text}`);
    assert.ok(!s.text.startsWith('## Section'), `Section heading must not appear in sentence: ${s.text}`);
    assert.ok(!s.text.startsWith('### Section'), `Subsection heading must not appear in sentence: ${s.text}`);
  }
  assert.equal(sentences[0].text, 'Data encryption is essential.');
  assert.equal(sentences[1].text, 'Firewalls block unauthorized traffic.');
  assert.ok(sentences[2].text.includes('Phishing attacks deceive users'));
  assert.ok(sentences[3].text.includes('Robust firewalls inspect packet headers'));
  assert.ok(sentences[4].text.includes('Multi-factor authentication verifies'));
});

test('Test B: Account security query correctly matches morphological variants and ranks password/MFA practices over firewalls', () => {
  const corpus = `# Enterprise Account Defense Protocol
1. Strong password practices include using long passwords, avoiding reuse, and enabling multi-factor authentication to secure accounts.
2. Network firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Automated software updates patch operating system vulnerabilities across server clusters.
4. Implementing account lockout policies and biometric verification methods further enhances user security.
5. Routine database backups ensure rapid recovery during catastrophic hardware failure.`;

  const sentences = tokenizeSentences(corpus);
  assert.equal(sentences.length, 5);

  const query = 'What methods improve the security of user accounts?';

  // 1. Verify morphological stemming bridges inflectional variants
  assert.equal(stemWord('accounts'), 'account');
  assert.equal(stemWord('security'), 'secure');
  assert.equal(stemWord('methods'), 'method');
  assert.equal(stemWord('practices'), 'practice');
  assert.equal(stemWord('improving'), 'improv');

  const summary = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Short',
    relevanceThreshold: 0.10,
    mmrDiversity: 0.30
  });

  assert.ok(summary.isThresholdMet, 'Threshold should be met for account security query');
  assert.ok(summary.summarySentences.length >= 2, 'Summary should contain relevant account security sentences');

  const selectedIds = summary.summarySentences.map(s => s.id);
  // S1 (password practices + MFA + secure accounts) and S4 (account lockout + verification methods + user security)
  // must be selected over unrelated S2 (firewalls) and S3 (software updates)
  assert.ok(selectedIds.includes('S1'), 'S1 (password practices & MFA) must be selected');
  assert.ok(selectedIds.includes('S4'), 'S4 (account lockout & verification methods) must be selected');
  assert.ok(!selectedIds.includes('S2'), 'S2 (network firewalls) must not be selected for account security query');
  assert.ok(!selectedIds.includes('S3'), 'S3 (software updates) must not be selected for account security query');
  assert.ok(!selectedIds.includes('S5'), 'S5 (database backups) must not be selected for account security query');

  // Verify chronological document ordering in final output
  assert.equal(summary.summarySentences[0].id, 'S1');
  assert.equal(summary.summarySentences[1].id, 'S4');
});

test('Test C: Cybersecurity methods multi-concept query evaluation, diagnostic ledger, and chronological ordering', () => {
  const cybersecurityCorpus = `# Cybersecurity and Data Privacy 1.
1. Phishing attacks deceive users into providing confidential credentials, undermining cybersecurity defenses.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Advanced encryption protocols scramble sensitive records so unauthorized parties cannot read data in transit or at rest.
4. Multi-factor authentication verifies user identity using independent credentials, mitigating password theft.
5. Regular cybersecurity training prepares staff to identify sophisticated social engineering ploys.
6. Endpoint detection agents continuously monitor devices for malware execution and abnormal privilege escalation.
7. Automated vulnerability scanners identify unpatched operating system flaws across the network perimeter.
8. Secure socket layers and cryptographic hashing maintain data integrity during communication.
9. Incident response procedures isolate compromised nodes rapidly to limit lateral adversary movement.
10. Intrusion detection systems analyze network logs to flag suspicious behavioral anomalies in real time.
11. A comprehensive cybersecurity posture combines firewalls, encryption, authentication, and user vigilance to protect data privacy.`;

  const sentences = tokenizeSentences(cybersecurityCorpus);
  assert.equal(sentences.length, 11);

  const query = 'How do phishing attacks, encryption, firewalls, and multi-factor authentication improve cybersecurity?';

  // 1. Standard threshold (tau = 0.15):
  // Demonstrates mathematical exclusion: single-concept sentences S2 (firewalls ~0.081) and S3 (encryption ~0.080)
  // fall below tau = 0.15 against an 8-term query.
  const summary15 = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Medium',
    relevanceThreshold: 0.15,
    mmrDiversity: 0.30
  });

  assert.ok(!summary15.summarySentences.some(s => s.text.includes('# Cybersecurity and Data Privacy')));

  const sFirewalls = summary15.rankedScores.find(s => s.id === 'S2');
  const sEncryption = summary15.rankedScores.find(s => s.id === 'S3');
  assert.ok(sFirewalls.score < 0.15, 'Firewall sentence score is below 0.15 against 8-term query');
  assert.ok(sEncryption.score < 0.15, 'Encryption sentence score is below 0.15 against 8-term query');

  const diagS2 = summary15.candidateDiagnostics.find(d => d.sentenceId === 'S2');
  assert.equal(diagS2.meetsThreshold, false);
  assert.equal(diagS2.finalSelectionStatus, 'EXCLUDED_BY_THRESHOLD');
  assert.ok(diagS2.exclusionReason.includes('below user threshold'));

  // 2. Calibrated threshold (tau = 0.05) with Detailed mode (budget = 8):
  // Admitting single-concept sentences allows all 4 query concepts + comprehensive summary to be extracted
  const summaryDetailed = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.05,
    mmrDiversity: 0.30
  });

  const detailedIds = summaryDetailed.summarySentences.map(s => s.id);
  assert.ok(detailedIds.includes('S1'), 'Includes S1 (phishing)');
  assert.ok(detailedIds.includes('S2'), 'Includes S2 (firewalls)');
  assert.ok(detailedIds.includes('S3'), 'Includes S3 (encryption)');
  assert.ok(detailedIds.includes('S4'), 'Includes S4 (multi-factor authentication)');
  assert.ok(detailedIds.includes('S11'), 'Includes S11 (comprehensive posture)');

  // Strict chronological reading order check
  for (let i = 0; i < summaryDetailed.summarySentences.length - 1; i++) {
    assert.ok(
      summaryDetailed.summarySentences[i].index < summaryDetailed.summarySentences[i + 1].index,
      'Summary sentences must strictly follow original document chronological reading order'
    );
  }
});

test('Test D: Unrelated query triggers zero-hallucination threshold refusal and reports nearest candidate', () => {
  const cybersecurityCorpus = `# Cybersecurity and Data Privacy 1.
1. Phishing attacks deceive users into providing confidential credentials, undermining cybersecurity defenses.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Advanced encryption protocols scramble sensitive records so unauthorized parties cannot read data in transit or at rest.`;

  const sentences = tokenizeSentences(cybersecurityCorpus);
  const unrelatedQuery = 'How does drip irrigation reduce water consumption?';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query: unrelatedQuery,
    relevanceThreshold: 0.15
  });

  assert.equal(result.isThresholdMet, false, 'System must refuse summary when threshold is not met');
  assert.equal(result.summarySentences.length, 0, 'No sentences may be fabricated on unrelated query');
  assert.ok(result.thresholdMessage.includes('No sentence in the document reached the relevance threshold'));
  assert.equal(typeof result.highestBelowScore, 'number');
  assert.equal(result.highestBelowScore, 0, 'Unrelated query has 0 lexical overlap');
  assert.equal(result.parameterAudit.status, 'threshold_unmet');

  // Verify diagnostic ledger reflects exclusion for all candidates
  assert.equal(result.candidateDiagnostics.length, 3);
  for (const row of result.candidateDiagnostics) {
    assert.equal(row.meetsThreshold, false);
    assert.equal(row.finalSelectionStatus, 'EXCLUDED_BY_THRESHOLD');
  }
});

test('Test E: Synonym limitation documents statistical IR lexical boundary for non-overlapping terms', () => {
  const sentence = 'Doctors prescribe medications to alleviate patient suffering in hospitals.';
  const sentences = tokenizeSentences(sentence);

  // Query with semantic similarity but zero lexical or morphological overlap
  const query = 'physician therapy healing';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    relevanceThreshold: 0.05
  });

  // In deterministic TF-IDF / BM25 IR without semantic embeddings, non-overlapping terms produce 0.000 cosine similarity
  assert.equal(result.isThresholdMet, false);
  assert.equal(result.rankedScores[0].score, 0);
  assert.equal(result.candidateDiagnostics[0].cosineSimilarity, 0);
  assert.equal(result.candidateDiagnostics[0].bm25Score, 0);
  // This verifies and documents the statistical lexical boundary of SOPHIA's extractive IR engine
});

test('Test F: Repetition reduction penalizes near-duplicate sentences via MMR redundancy', () => {
  const corpus = `Phishing attacks deceive users into providing confidential credentials, undermining cybersecurity defenses.
Phishing attacks deceive users into submitting sensitive credentials, undermining organizational security defenses.
Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
Advanced encryption protocols scramble sensitive records so unauthorized parties cannot read data in transit or at rest.`;

  const sentences = tokenizeSentences(corpus);
  assert.equal(sentences.length, 4);

  const query = 'phishing attacks firewalls encryption';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Short', // Target: 3 sentences
    relevanceThreshold: 0.05,
    mmrDiversity: 0.35
  });

  const selectedIds = result.summarySentences.map(s => s.id);
  // Must select S1 (phishing), but reject S2 (near-duplicate) in favor of diverse concepts S3 (firewalls) and S4 (encryption)
  assert.ok(selectedIds.includes('S1'), 'S1 should be selected');
  assert.ok(!selectedIds.includes('S2'), 'S2 near-duplicate should be penalized by MMR redundancy');
  assert.ok(selectedIds.includes('S3'), 'S3 (firewalls) should be selected for diversity');
  assert.ok(selectedIds.includes('S4'), 'S4 (encryption) should be selected for diversity');

  // Verify S2 in candidate diagnostics has high redundancy with S1
  const diagS2 = result.candidateDiagnostics.find(d => d.sentenceId === 'S2');
  assert.ok(diagS2.redundancyScore > 0.50, `Near duplicate should have redundancy > 0.50, got ${diagS2.redundancyScore}`);
  assert.equal(diagS2.redundantWith, 'S1');
});

test('Test G: Citation integrity preserves original sentence IDs, verbatim wording, unpaginated page: null, and chronological ordering', () => {
  const corpus = `Convolutional neural networks analyze radiographic scans with high sensitivity.
Radiologists review automated findings to verify diagnostic accuracy.
Hospital worklists prioritize emergent findings to reduce treatment latency.
Electronic health records provide longitudinal context for clinical decision making.`;

  const sentences = tokenizeSentences(corpus);
  const query = 'neural networks radiographic scans automated findings';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Short',
    relevanceThreshold: 0.05
  });

  assert.ok(result.summarySentences.length > 0);

  // Verbatim text guarantee, sequential IDs, and page: null
  for (const s of result.summarySentences) {
    const orig = sentences.find(o => o.id === s.id);
    assert.ok(orig, `Extracted ID ${s.id} must exist in source sentences`);
    assert.strictEqual(s.text, orig.text, 'Extracted text must match original source verbatim');
    assert.strictEqual(s.page, null, 'Unpaginated text must have page: null');
  }

  // Chronological order verification
  for (let i = 0; i < result.summarySentences.length - 1; i++) {
    assert.ok(
      result.summarySentences[i].index < result.summarySentences[i + 1].index,
      'Extracted summary must follow original document chronological order'
    );
  }
});

test('Test H: Summary length budgets strictly respect Short (3), Medium (5), and Detailed (8) limits', () => {
  const corpus = `Sentence one provides background on artificial intelligence systems.
Sentence two explains machine learning models in modern diagnostic imaging.
Sentence three describes neural network architectures for classification.
Sentence four covers clinical decision support workflows in emergency medicine.
Sentence five details automated radiology triage for acute ischemic stroke.
Sentence six discusses electronic health record predictive analytics.
Sentence seven explores federated learning for privacy-preserving medical imaging.
Sentence eight examines differential privacy guarantees in clinical computing.
Sentence nine analyzes algorithmic bias and ethical healthcare governance.
Sentence ten summarizes clinical validation standards across diverse hospitals.`;

  const sentences = tokenizeSentences(corpus);
  assert.equal(sentences.length, 10);

  const query = 'artificial intelligence machine learning neural network clinical predictive analytics';

  // Short mode budget: max 3
  const resShort = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Short',
    relevanceThreshold: 0.01
  });
  assert.equal(resShort.summarySentences.length, 3, 'Short mode budget must be exactly 3');

  // Medium mode budget: max 5
  const resMed = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Medium',
    relevanceThreshold: 0.01
  });
  assert.equal(resMed.summarySentences.length, 5, 'Medium mode budget must be exactly 5');

  // Detailed mode budget: max 8
  const resDetailed = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.01
  });
  assert.equal(resDetailed.summarySentences.length, 8, 'Detailed mode budget must be exactly 8');
});

test('Candidate Diagnostic Ledger: candidateDiagnostics provides all 11 required audit fields per candidate sentence', () => {
  const corpus = `Phishing attacks deceive users into providing confidential credentials.
Robust firewalls inspect packet headers and filter suspicious network traffic.
Multi-factor authentication verifies user identity using independent credentials.`;

  const sentences = tokenizeSentences(corpus);
  const query = 'phishing attacks firewalls';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Short',
    relevanceThreshold: 0.05
  });

  assert.equal(result.candidateDiagnostics.length, 3);

  // Check all 11 required fields on every candidate row
  const requiredFields = [
    'sentenceId',
    'originalSentence',
    'normalizedTokens',
    'cosineSimilarity',
    'bm25Score',
    'thresholdValue',
    'passedThreshold',
    'mmrRelevanceScore',
    'mmrRedundancyScore',
    'finalSelectionStatus',
    'exclusionReason'
  ];

  for (const diag of result.candidateDiagnostics) {
    for (const field of requiredFields) {
      assert.ok(field in diag, `Candidate diagnostic row must contain field "${field}"`);
    }
    assert.equal(typeof diag.sentenceId, 'string');
    assert.equal(typeof diag.originalSentence, 'string');
    assert.ok(Array.isArray(diag.normalizedTokens));
    assert.equal(typeof diag.cosineSimilarity, 'number');
    assert.equal(typeof diag.bm25Score, 'number');
    assert.equal(typeof diag.thresholdValue, 'number');
    assert.equal(typeof diag.passedThreshold, 'boolean');
    assert.equal(typeof diag.mmrRelevanceScore, 'number');
    assert.equal(typeof diag.mmrRedundancyScore, 'number');
    assert.ok(['SELECTED', 'EXCLUDED_BY_THRESHOLD', 'EXCLUDED_BY_MMR_OR_LENGTH'].includes(diag.finalSelectionStatus));
  }
});

// ============================================================================
// Detailed Mode Configuration, Ranking Metric Consistency & Password Diagnostics
// ============================================================================

test('getTargetSentenceCount maps length modes to 3, 5, and 8 with case insensitivity and numeric fallback', () => {
  assert.equal(getTargetSentenceCount('Short'), 3);
  assert.equal(getTargetSentenceCount('short'), 3);
  assert.equal(getTargetSentenceCount('SHORT'), 3);

  assert.equal(getTargetSentenceCount('Medium'), 5);
  assert.equal(getTargetSentenceCount('medium'), 5);
  assert.equal(getTargetSentenceCount(null), 5);
  assert.equal(getTargetSentenceCount(undefined), 5);
  assert.equal(getTargetSentenceCount(''), 5);

  assert.equal(getTargetSentenceCount('Detailed'), 8);
  assert.equal(getTargetSentenceCount('detailed'), 8);
  assert.equal(getTargetSentenceCount('DETAILED'), 8);

  assert.equal(getTargetSentenceCount(3), 3);
  assert.equal(getTargetSentenceCount(5), 5);
  assert.equal(getTargetSentenceCount(8), 8);
  assert.equal(getTargetSentenceCount(10), 10);
});

test('Detailed mode reproducibility audit records targetSentenceCount: 8 even when candidates are fewer than budget', () => {
  // Document with only 1 sentence that mentions account security
  const corpus = `# Security Notice
1. Implementing account lockout policies and biometric verification methods further enhances user security.
2. Network firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Automated software updates patch operating system vulnerabilities across server clusters.
4. Routine database backups ensure rapid recovery during catastrophic hardware failure.`;

  const sentences = tokenizeSentences(corpus);
  const query = 'What methods improve the security of user accounts?';

  // Request Detailed mode (target 8) at threshold 0.15 where only S1 qualifies
  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.15,
    mmrDiversity: 0.30
  });

  assert.ok(result.isThresholdMet);
  // Only 1 sentence passes threshold
  assert.equal(result.summarySentences.length, 1);
  assert.equal(result.summarySentences[0].id, 'S1');

  // Parameter audit must accurately record the requested targetSentenceCount (8) rather than collapsing to 1
  assert.equal(result.parameterAudit.summaryMode, 'Detailed');
  assert.equal(result.parameterAudit.lengthMode, 'Detailed');
  assert.equal(result.parameterAudit.targetSentenceCount, 8, 'Audit must record requested target count of 8');
  assert.equal(result.parameterAudit.requestedTargetCount, 8);
  assert.equal(result.parameterAudit.effectiveTargetCount, 1, 'Audit must record effective candidate-constrained count of 1');
  assert.equal(result.parameterAudit.eligibleCandidateCount, 1);
  assert.equal(result.parameterAudit.extractedSentenceCount, 1);
  assert.equal(result.parameterAudit.documentSentenceCount, 4);

  // When 10 candidates qualify, Detailed mode extracts exactly 8
  const tenSentences = Array.from({ length: 12 }, (_, i) => ({
    id: `S${i + 1}`,
    index: i + 1,
    text: `Method ${i + 1} provides security protocols for user accounts and authentication.`,
    page: null
  }));

  const res10 = generateQueryFocusedSummary({
    documentSentences: tenSentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.05
  });

  assert.equal(res10.summarySentences.length, 8, 'Detailed mode must extract exactly 8 when 12 qualify');
  assert.equal(res10.parameterAudit.targetSentenceCount, 8);
  assert.equal(res10.parameterAudit.effectiveTargetCount, 8);
  assert.equal(res10.parameterAudit.eligibleCandidateCount, 12);
  assert.equal(res10.parameterAudit.extractedSentenceCount, 8);
});

test('Ranking metric consistency: Cosine vs BM25 controls candidate qualification and threshold decisions', () => {
  const corpus = `Sentence one contains neural networks and artificial intelligence algorithms.
Sentence two mentions diagnostic imaging in hospital clinics.`;
  const sentences = tokenizeSentences(corpus);
  const query = 'neural networks artificial intelligence';

  // 1. Under Cosine ranking
  const resCosine = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    rankingMetric: 'cosine',
    relevanceThreshold: 0.10
  });
  assert.equal(resCosine.rankingMetric, 'cosine');
  assert.equal(resCosine.parameterAudit.rankingMetric, 'cosine');
  assert.ok(resCosine.candidateDiagnostics[0].thresholdDecision.includes('Cosine'));
  assert.equal(resCosine.candidateDiagnostics[0].relevanceScore, resCosine.candidateDiagnostics[0].cosineSimilarity);

  // 2. Under BM25 ranking
  const resBM25 = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    rankingMetric: 'bm25',
    relevanceThreshold: 0.10
  });
  assert.equal(resBM25.rankingMetric, 'bm25');
  assert.equal(resBM25.parameterAudit.rankingMetric, 'bm25');
  assert.ok(resBM25.candidateDiagnostics[0].thresholdDecision.includes('BM25'));
  assert.equal(resBM25.candidateDiagnostics[0].relevanceScore, resBM25.candidateDiagnostics[0].bm25Score);
});

test('Issue 2 Diagnostic: Missing password sentence inspection proves exclusion by relevance threshold (0.000 cosine / BM25)', () => {
  const fourSentenceCorpus = `# Security Notice
1. Strong password practices include using long passwords, avoiding reuse, and enabling multi-factor authentication.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Implementing account lockout policies and biometric verification methods further enhances user security.
4. Routine database backups ensure rapid recovery during catastrophic hardware failure.`;

  const sentences = tokenizeSentences(fourSentenceCorpus);
  assert.equal(sentences.length, 4, 'Four-sentence diagnostic corpus must tokenize into exactly 4 sentences');

  const query = 'What methods improve the security of user accounts?';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.15,
    mmrDiversity: 0.30
  });

  // Inspect the original strong password sentence (S1)
  const passwordDiag = result.candidateDiagnostics.find(d => d.sentenceId === 'S1');
  assert.ok(passwordDiag, 'S1 must be present in candidate diagnostics');

  // Verify exact metrics requested by user prompt
  assert.equal(passwordDiag.sentenceId, 'S1');
  assert.ok(passwordDiag.originalSentence.includes('Strong password practices include using long passwords'));
  assert.ok(passwordDiag.normalizedTokens.includes('password'));
  assert.ok(passwordDiag.normalizedTokens.includes('practice'));
  assert.ok(passwordDiag.normalizedTokens.includes('multi-factor'));

  // S1 has zero lexical overlap with query tokens ['method', 'improve', 'secure', 'user', 'account']
  assert.equal(passwordDiag.cosineSimilarity, 0, 'Cosine similarity must be 0 for zero lexical overlap');
  assert.equal(passwordDiag.rawBM25, 0, 'Raw BM25 must be 0 for zero lexical overlap');
  assert.equal(passwordDiag.normalizedBM25, 0, 'Normalized BM25 must be 0 for zero lexical overlap');
  assert.equal(passwordDiag.bm25Score, 0);
  assert.equal(passwordDiag.meetsThreshold, false);
  assert.equal(passwordDiag.passedThreshold, false);
  assert.equal(passwordDiag.thresholdDecision, 'BELOW_THRESHOLD (Cosine < 0.15)');
  assert.equal(passwordDiag.finalSelectionStatus, 'EXCLUDED_BY_THRESHOLD');
  assert.ok(passwordDiag.exclusionReason.includes('below user threshold'));
  // Proves it never entered MMR because it never passed threshold filtering
});

test('Dataset Consistency: Evaluates both original 15-sentence cybersecurity corpus and 4-sentence diagnostic corpus independently', () => {
  // 1. Original 15-sentence comprehensive cybersecurity dataset
  const original15SentenceCorpus = `# Cybersecurity and Data Privacy 1.
1. Phishing attacks deceive users into providing confidential credentials, undermining cybersecurity defenses.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Advanced encryption protocols scramble sensitive records so unauthorized parties cannot read data in transit or at rest.
4. Multi-factor authentication verifies user identity using independent credentials, mitigating password theft.
5. Regular cybersecurity training prepares staff to identify sophisticated social engineering ploys.
6. Endpoint detection agents continuously monitor devices for malware execution and abnormal privilege escalation.
7. Automated vulnerability scanners identify unpatched operating system flaws across the network perimeter.
8. Secure socket layers and cryptographic hashing maintain data integrity during communication.
9. Incident response procedures isolate compromised nodes rapidly to limit lateral adversary movement.
10. Intrusion detection systems analyze network logs to flag suspicious behavioral anomalies in real time.
11. A comprehensive cybersecurity posture combines firewalls, encryption, authentication, and user vigilance to protect data privacy.
12. Security information and event management systems aggregate alerts to provide unified situational awareness across the enterprise.
13. Zero-trust architecture mandates continuous identity verification for every access request regardless of network location.
14. Automated patch management minimizes system exposure to known software exploits and critical zero-day vulnerabilities.
15. Regular penetration testing uncovers perimeter security weaknesses before malicious adversaries can exploit them.`;

  const sents15 = tokenizeSentences(original15SentenceCorpus);
  assert.equal(sents15.length, 15, 'Must tokenize into exactly 15 body sentences, heading excluded');
  for (const s of sents15) {
    assert.ok(!s.text.includes('# Cybersecurity and Data Privacy'), 'Heading must not be treated as a sentence');
  }

  // Run multi-concept query on 15-sentence dataset
  const query = 'How do phishing attacks, encryption, firewalls, and multi-factor authentication improve cybersecurity?';
  const res15 = generateQueryFocusedSummary({
    documentSentences: sents15,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.05,
    mmrDiversity: 0.30
  });

  // In the 15-sentence corpus, exactly 6 sentences contain query terms (S1, S2, S3, S4, S5, S11)
  // The remaining 9 sentences have zero lexical overlap (cosine = 0.000).
  // Under zero-hallucination guarantees, Detailed mode extracts all 6 qualifying candidates
  // and refuses to pull in irrelevant sentences to fill the budget of 8.
  assert.equal(res15.totalDocumentSentences, 15);
  assert.equal(res15.parameterAudit.documentSentenceCount, 15);
  assert.equal(res15.parameterAudit.targetSentenceCount, 8, 'Requested target count is 8');
  assert.equal(res15.parameterAudit.effectiveTargetCount, 6, 'Only 6 relevant candidates qualify');
  assert.equal(res15.summarySentences.length, 6, 'Detailed mode extracts all 6 qualifying candidates without fabricating extra sentences');

  // Verify all 4 concepts are present in extraction
  const ids15 = res15.summarySentences.map(s => s.id);
  assert.ok(ids15.includes('S1'), 'Includes S1 (phishing)');
  assert.ok(ids15.includes('S2'), 'Includes S2 (firewalls)');
  assert.ok(ids15.includes('S3'), 'Includes S3 (encryption)');
  assert.ok(ids15.includes('S4'), 'Includes S4 (multi-factor authentication)');
  assert.ok(ids15.includes('S11'), 'Includes S11 (comprehensive posture)');

  // Verify chronological document ordering
  for (let i = 0; i < res15.summarySentences.length - 1; i++) {
    assert.ok(res15.summarySentences[i].index < res15.summarySentences[i + 1].index);
  }

  // 2. Four-sentence diagnostic dataset
  const fourSentenceCorpus = `# Security Notice
1. Strong password practices include using long passwords, avoiding reuse, and enabling multi-factor authentication.
2. Robust firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Implementing account lockout policies and biometric verification methods further enhances user security.
4. Routine database backups ensure rapid recovery during catastrophic hardware failure.`;

  const sents4 = tokenizeSentences(fourSentenceCorpus);
  assert.equal(sents4.length, 4, 'Must tokenize into exactly 4 body sentences');

  const res4 = generateQueryFocusedSummary({
    documentSentences: sents4,
    query: 'What methods improve the security of user accounts?',
    lengthMode: 'Detailed',
    relevanceThreshold: 0.15
  });

  assert.equal(res4.totalDocumentSentences, 4);
  assert.equal(res4.parameterAudit.documentSentenceCount, 4);
  assert.equal(res4.parameterAudit.targetSentenceCount, 8, 'Requested target count is 8');
  assert.equal(res4.parameterAudit.effectiveTargetCount, 1, 'Only 1 sentence qualifies at threshold 0.15');
  assert.equal(res4.summarySentences.length, 1);
  assert.equal(res4.summarySentences[0].id, 'S3'); // S3 in 4-sentence corpus is account lockout policies
});

test('BM25 Normalization Audit: rawBM25 and normalizedBM25 (BM25 / (1 + BM25)) calculated correctly and distinguished in diagnostics', () => {
  const corpus = `# Account Defense Guide
1. Strong password practices include using long passwords, avoiding reuse, and enabling multi-factor authentication to secure accounts.
2. Network firewalls inspect packet headers and filter suspicious network traffic before it reaches internal servers.
3. Implementing account lockout policies and biometric verification methods further enhances user security.
4. Routine database backups ensure rapid recovery during catastrophic hardware failure.`;

  const sentences = tokenizeSentences(corpus);
  const query = 'What methods improve the security of user accounts?';

  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query,
    rankingMetric: 'bm25',
    relevanceThreshold: 0.15
  });

  // Verify candidate diagnostics contains both rawBM25 and normalizedBM25
  const s1Diag = result.candidateDiagnostics.find(d => d.sentenceId === 'S1');
  assert.ok(s1Diag);
  assert.ok(typeof s1Diag.rawBM25 === 'number', 'rawBM25 must be a number');
  assert.ok(typeof s1Diag.normalizedBM25 === 'number', 'normalizedBM25 must be a number');
  assert.ok(typeof s1Diag.bm25Score === 'number', 'bm25Score must be a number');

  // Mathematical verification: normalizedBM25 === rawBM25 / (1 + rawBM25)
  const expectedNormalized = Number((s1Diag.rawBM25 / (1 + s1Diag.rawBM25)).toFixed(6));
  assert.equal(s1Diag.normalizedBM25, expectedNormalized, 'Normalized BM25 must equal rawBM25 / (1 + rawBM25)');
  assert.equal(s1Diag.bm25Score, expectedNormalized);

  // Concrete numerical audit for S1:
  // Raw BM25 is ~3.0464, Normalized BM25 is ~0.7529
  assert.ok(s1Diag.rawBM25 > 2.0 && s1Diag.rawBM25 < 4.5, `Raw BM25 should be in [2.0, 4.5], got ${s1Diag.rawBM25}`);
  assert.ok(s1Diag.normalizedBM25 > 0.70 && s1Diag.normalizedBM25 < 0.85, `Normalized BM25 should be in [0.70, 0.85], got ${s1Diag.normalizedBM25}`);

  // Under BM25 ranking, relevanceScore uses normalizedBM25
  assert.equal(s1Diag.relevanceScore, s1Diag.normalizedBM25);
  assert.equal(s1Diag.meetsThreshold, true, '0.7529 is >= 0.15 threshold');
  assert.ok(s1Diag.thresholdDecision.includes('QUALIFIED (BM25 ≥ 0.15)'));
});
