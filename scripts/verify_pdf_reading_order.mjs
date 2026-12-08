import fs from 'fs';
import path from 'path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { tokenizeSentences } from '../src/services/nlpEngine.js';

const papers = [
  'D:/research paper(models)/AI-driven Anomaly Detection Model.pdf',
  'D:/research paper(models)/Cybersecurity_Threat_Detection_using_Machine_Learn.pdf',
  'D:/research paper(models)/Intrusion_Detection_System_Using_machine_learning_.pdf'
];

async function analyzePaper(pdfPath) {
  const filename = path.basename(pdfPath);
  console.log(`\n======================================================================`);
  console.log(`ANALYZING ACADEMIC PDF: ${filename}`);
  console.log(`======================================================================`);

  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const pdfDoc = await pdfjsLib.getDocument({ data, isEvalSupported: false, useWorkerFetch: false }).promise;

  console.log(`[Document Info] Total Pages: ${pdfDoc.numPages}`);

  const failureLog = [];
  const pageSummaries = [];

  for (let pageNum = 1; pageNum <= Math.min(pdfDoc.numPages, 4); pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale: 1.0 });

    const pageWidth = viewport.width;
    const pageHeight = viewport.height;
    const midX = pageWidth / 2;

    // Filter non-empty items
    const rawItems = textContent.items
      .filter(item => item.str && item.str.trim().length > 0)
      .map(item => ({
        str: item.str,
        x: Math.round(item.transform[4]),
        y: Math.round(item.transform[5]),
        w: Math.round(item.width),
        h: Math.round(item.height)
      }));

    // Detect column distribution
    const leftItems = rawItems.filter(it => it.x < midX - 20 && it.y > 60 && it.y < pageHeight - 60);
    const rightItems = rawItems.filter(it => it.x >= midX - 20 && it.y > 60 && it.y < pageHeight - 60);
    const isMultiColumn = leftItems.length > 15 && rightItems.length > 15;

    // Detect header and footer
    const headerItems = rawItems.filter(it => it.y >= pageHeight - 50);
    const _footerItems = rawItems.filter(it => it.y <= 50);

    // Naive raw stream concatenation
    const naiveText = rawItems.map(it => it.str).join(' ');

    // Column-aware extraction:
    // Left column sorted top-to-bottom (descending y), then right column sorted top-to-bottom
    let columnAwareItems = [];
    if (isMultiColumn) {
      // Sort left column: descending y, then ascending x
      const sortedLeft = [...leftItems].sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));
      const sortedRight = [...rightItems].sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));
      columnAwareItems = [...sortedLeft, ...sortedRight];
    } else {
      columnAwareItems = [...rawItems].sort((a, b) => (Math.abs(b.y - a.y) > 4 ? b.y - a.y : a.x - b.x));
    }

    const columnAwareText = columnAwareItems.map(it => it.str).join(' ');

    // Check sentence boundaries under naive vs column-aware
    const naiveSentences = tokenizeSentences(naiveText);
    const colSentences = tokenizeSentences(columnAwareText);

    // Failure checks:
    // 1. Column interleaving: Check if rawItems alternate left and right within consecutive lines
    let interleaveCount = 0;
    for (let i = 1; i < Math.min(rawItems.length, 60); i++) {
      const prevLeft = rawItems[i - 1].x < midX;
      const currLeft = rawItems[i].x < midX;
      if (prevLeft !== currLeft && Math.abs(rawItems[i].y - rawItems[i - 1].y) < 15) {
        interleaveCount++;
      }
    }

    // 2. Equation fragments check
    const mathChars = rawItems.filter(it => /^[=+\-×÷∑∫√λσμπτ≤≥≠]$/.test(it.str.trim()));
    // 3. Table/numeric density check
    const _numericItems = rawItems.filter(it => /^\d+(\.\d+)?%?$/.test(it.str.trim()));

    if (interleaveCount > 3) {
      failureLog.push(`Page ${pageNum}: Detected ${interleaveCount} raw-stream column crossovers. Naive extraction interleaves left/right columns.`);
    }
    if (headerItems.length > 0) {
      failureLog.push(`Page ${pageNum}: Running header detected ("${headerItems.map(h => h.str).join(' ').slice(0, 50)}..."). In naive extraction, headers merge into body text.`);
    }
    if (mathChars.length > 3) {
      failureLog.push(`Page ${pageNum}: Detected ${mathChars.length} isolated math symbols. Mathematical expressions risk fragmented tokenization.`);
    }

    pageSummaries.push({
      page: pageNum,
      isMultiColumn,
      pageWidth,
      pageHeight,
      rawItemCount: rawItems.length,
      colAwareSentenceCount: colSentences.length,
      naiveSentenceCount: naiveSentences.length,
      interleaveCrossovers: interleaveCount,
      headerSnippet: headerItems.map(h => h.str).join(' ').slice(0, 45) || 'None',
      firstColSentence: colSentences[0]?.text?.slice(0, 75) || 'None'
    });
  }

  console.log('Page extraction summary:');
  console.table(pageSummaries);

  console.log('\nDocumented Extraction Hazards & Failures:');
  if (failureLog.length === 0) {
    console.log('None detected.');
  } else {
    failureLog.forEach(f => console.log(' ⚠ ' + f));
  }

  return { filename, pageSummaries, failureLog };
}

async function run() {
  const results = [];
  for (const paper of papers) {
    if (fs.existsSync(paper)) {
      results.push(await analyzePaper(paper));
    } else {
      console.log(`Skipping missing paper: ${paper}`);
    }
  }

  fs.writeFileSync('D:/Sophia/evidence/pdf_reading_order_audit.json', JSON.stringify(results, null, 2));
  console.log('\nAudit complete. Results saved to D:/Sophia/evidence/pdf_reading_order_audit.json');
}

run().catch(console.error);
