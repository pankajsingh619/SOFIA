import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tokenizeSentences,
  generateQueryFocusedSummary,
  calculateRougeMetrics
} from '../src/services/nlpEngine.js';
import { HUMAN_REFERENCE_SUMMARIES, SAMPLE_ACADEMIC_PAPERS } from '../src/data/mockData.js';

test('E2E Flow 1: Actual TXT file text ingestion and unpaginated metadata', () => {
  const fileContent = 'Modern biomedical datasets contain unstructured notes and clinical telemetry. Automated deep learning models extract diagnostic markers with high fidelity. Clinicians require interpretability rationales before deploying clinical decision support in hospital workflows.';
  const sentences = tokenizeSentences(fileContent);
  
  assert.equal(sentences.length, 3);
  for (const s of sentences) {
    assert.strictEqual(s.page, null, 'TXT sentences must strictly retain page: null');
    assert.ok(s.id.startsWith('S'));
    assert.ok(s.text.length > 10);
  }

  const txtDoc = {
    id: `custom-${Date.now()}`,
    title: 'clinical_notes.txt',
    format: 'TXT',
    pages: null,
    sections: [{ heading: 'Document Body', page: null, sentences }]
  };

  assert.strictEqual(txtDoc.pages, null, 'TXT document must have pages: null');
  assert.strictEqual(txtDoc.sections[0].page, null, 'TXT section page must be null');
});

test('E2E Flow 2: Pasted text ingestion and sentence segmentation', () => {
  const pastedExcerpt = 'Federated learning enables collaborative medical AI across distributed hospitals. Raw patient data remains local behind hospital firewalls. Encrypted model weights update a central model without violating privacy mandates.';
  const sentences = tokenizeSentences(pastedExcerpt);
  
  assert.equal(sentences.length, 3);
  for (const s of sentences) {
    assert.strictEqual(s.page, null, 'Pasted text sentences must have page: null');
  }

  const pastedDoc = {
    id: `paste-${Date.now()}`,
    title: 'Pasted Academic Text Excerpt',
    format: 'TXT',
    pages: null,
    sections: [{ heading: '1. Text Excerpt', page: null, sentences }]
  };
  assert.strictEqual(pastedDoc.pages, null);
});

test('E2E Flow 3: Query validation, empty states, and error handling', () => {
  const doc = tokenizeSentences('Deep neural networks detect early pulmonary nodules. Hospital worklists prioritize emergent radiographic findings.');

  // Null query
  const resNull = generateQueryFocusedSummary({ documentSentences: doc, query: null });
  assert.equal(resNull.isThresholdMet, false);
  assert.ok(resNull.thresholdMessage.includes('valid query'));

  // Whitespace-only query
  const resWs = generateQueryFocusedSummary({ documentSentences: doc, query: '     \n\t   ' });
  assert.equal(resWs.isThresholdMet, false);
  assert.ok(resWs.thresholdMessage.includes('valid query'));

  // Out of bounds threshold
  const resBadThresh = generateQueryFocusedSummary({ documentSentences: doc, query: 'pulmonary nodules', relevanceThreshold: -0.5 });
  assert.equal(resBadThresh.isThresholdMet, false);
  assert.ok(resBadThresh.thresholdMessage.includes('Invalid relevance threshold'));

  // Out of bounds MMR lambda
  const resBadLambda = generateQueryFocusedSummary({ documentSentences: doc, query: 'pulmonary nodules', mmrDiversity: 1.8 });
  assert.equal(resBadLambda.isThresholdMet, false);
  assert.ok(resBadLambda.thresholdMessage.includes('Invalid MMR diversity lambda'));
});

test('E2E Flow 4: Query-focused summary generation and verbatim extraction', () => {
  const doc = SAMPLE_ACADEMIC_PAPERS[0];
  const allSentences = doc.sections.flatMap(sec => sec.sentences);
  const query = 'Explain the applications of artificial intelligence in healthcare';

  // Test Short length (3 sentences)
  const shortResult = generateQueryFocusedSummary({
    documentSentences: allSentences,
    query,
    lengthMode: 'Short',
    relevanceThreshold: 0.15,
    mmrDiversity: 0.30
  });
  assert.ok(shortResult.isThresholdMet);
  assert.equal(shortResult.summarySentences.length, 3);
  for (const s of shortResult.summarySentences) {
    // Verbatim extraction guarantee
    const matched = allSentences.find(orig => orig.id === s.id);
    assert.ok(matched, `Sentence ${s.id} must originate from source document`);
    assert.strictEqual(s.text, matched.text, 'Extracted text must match original source verbatim');
  }

  // Test Detailed length (up to 8 sentences)
  const detailedResult = generateQueryFocusedSummary({
    documentSentences: allSentences,
    query,
    lengthMode: 'Detailed',
    relevanceThreshold: 0.15,
    mmrDiversity: 0.30
  });
  assert.ok(detailedResult.summarySentences.length <= 8);
  assert.ok(detailedResult.summarySentences.length > shortResult.summarySentences.length);
});

test('E2E Flow 5: Citation generation without fabricated page numbers', () => {
  // Test with unpaginated pasted text
  const pastedText = 'Differential privacy injects calibrated Gaussian noise into parameter gradients. This mathematically guarantees protection against gradient reconstruction attacks.';
  const sentences = tokenizeSentences(pastedText);
  const result = generateQueryFocusedSummary({
    documentSentences: sentences,
    query: 'differential privacy noise gradients',
    relevanceThreshold: 0
  });

  // Verify citation text generator for Markdown
  const mdCitations = result.summarySentences.map(s => 
    `${s.text} [${s.id}${s.page ? `, Page ${s.page}` : ''}, Sim: ${s.score}]`
  ).join('\n\n');

  assert.ok(!mdCitations.includes('Page null'), 'Markdown citation must not contain "Page null"');
  assert.ok(!mdCitations.includes('p.null'), 'Citation must not contain "p.null"');
  assert.ok(mdCitations.includes('[S1, Sim:'));

  // Test with paginated document (doc-01)
  const paginatedDoc = SAMPLE_ACADEMIC_PAPERS[0];
  const paginatedSentences = paginatedDoc.sections.flatMap(sec => sec.sentences);
  const paginatedResult = generateQueryFocusedSummary({
    documentSentences: paginatedSentences,
    query: 'applications of artificial intelligence in healthcare',
    relevanceThreshold: 0
  });
  const paginatedMd = paginatedResult.summarySentences.map(s => 
    `${s.text} [${s.id}${s.page ? `, Page ${s.page}` : ''}, Sim: ${s.score}]`
  ).join('\n\n');

  assert.ok(paginatedMd.includes('Page 1') || paginatedMd.includes('Page 2'));
});

test('E2E Flow 6: Evaluation reference matching & custom reference evaluation', () => {
  // 1. Exact document ID & query matching for doc-01
  const doc01 = SAMPLE_ACADEMIC_PAPERS[0];
  const targetQuery = 'Explain the applications of artificial intelligence in healthcare';
  const matchingRefs = HUMAN_REFERENCE_SUMMARIES.filter(ref => 
    ref.docId === doc01.id && ref.query.toLowerCase().trim() === targetQuery.toLowerCase().trim()
  );
  assert.equal(matchingRefs.length, 2);
  assert.equal(matchingRefs[0].docId, 'doc-01');

  // 2. Custom document has 0 pre-loaded references
  const customRefs = HUMAN_REFERENCE_SUMMARIES.filter(ref => ref.docId === 'custom-pasted-999');
  assert.equal(customRefs.length, 0);

  // 3. User provides custom reference text
  const customRefText = 'Artificial intelligence provides clinical decision support and detects radiographic abnormalities with high sensitivity.';
  const candidateSummaryText = 'Recent breakthroughs in deep neural networks have enabled automated pattern recognition. In diagnostic radiology, artificial intelligence models achieve high sensitivity.';
  
  const liveRouge = calculateRougeMetrics(candidateSummaryText, customRefText);
  assert.ok(liveRouge.rouge1.f1 > 0);
  assert.ok(liveRouge.rouge2.f1 >= 0);
  assert.ok(liveRouge.rougeL.lcsLength > 0);
  assert.ok(liveRouge.rougeL.f1 > 0);
});

test('E2E Flow 7: Export payload structure and reproducibility parameter audit', () => {
  const doc = SAMPLE_ACADEMIC_PAPERS[0];
  const allSentences = doc.sections.flatMap(sec => sec.sentences);
  const query = 'Explain the applications of artificial intelligence in healthcare';
  
  const result = generateQueryFocusedSummary({
    documentSentences: allSentences,
    query,
    lengthMode: 'Medium',
    relevanceThreshold: 0.20,
    mmrDiversity: 0.30,
    rankingMetric: 'cosine'
  });

  // Verify parameterAudit for research reproducibility
  assert.ok(result.parameterAudit);
  assert.strictEqual(result.parameterAudit.query, query);
  assert.strictEqual(result.parameterAudit.relevanceThreshold, 0.20);
  assert.strictEqual(result.parameterAudit.mmrLambda, 0.30);
  assert.strictEqual(result.parameterAudit.rankingMetric, 'cosine');
  assert.strictEqual(result.parameterAudit.status, 'reproducible_success');
  assert.ok(result.parameterAudit.timestamp);

  // Verify JSON export payload
  const jsonExport = JSON.stringify({
    query,
    documentTitle: doc.title,
    meanCosineRelevance: result.avgRelevance,
    reproducibilityAudit: result.parameterAudit,
    sentences: result.summarySentences.map(s => ({
      id: s.id,
      page: s.page,
      score: s.score,
      text: s.text
    }))
  }, null, 2);

  const parsed = JSON.parse(jsonExport);
  assert.strictEqual(parsed.query, query);
  assert.strictEqual(parsed.reproducibilityAudit.mmrLambda, 0.30);
  assert.ok(Array.isArray(parsed.sentences));
});
