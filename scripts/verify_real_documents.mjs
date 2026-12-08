import fs from 'fs';
import path from 'path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';
import { tokenizeSentences } from '../src/services/nlpEngine.js';

async function testPdf(pdfPath) {
  console.log(`\n==================================================`);
  console.log(`TESTING REAL ACADEMIC PDF: ${path.basename(pdfPath)}`);
  console.log(`==================================================`);
  
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjsLib.getDocument({ data, isEvalSupported: false, useWorkerFetch: false });
  const pdfDoc = await loadingTask.promise;
  
  console.log(`Total Pages Extracted: ${pdfDoc.numPages}`);
  let totalSentences = 0;
  const pageStats = [];

  for (let pageNum = 1; pageNum <= Math.min(pdfDoc.numPages, 5); pageNum++) {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Sort text items by y (descending) and x (ascending) to analyze reading order
    const items = textContent.items.map(item => ({
      str: item.str,
      x: item.transform[4],
      y: item.transform[5],
      hasEOL: item.hasEOL
    }));

    // Detect if layout is multi-column by checking x distribution
    const xPositions = items.map(it => it.x).filter(x => x > 50 && x < 500);
    const minX = Math.min(...xPositions);
    const maxX = Math.max(...xPositions);
    const midX = (minX + maxX) / 2;
    const leftCount = xPositions.filter(x => x < midX - 30).length;
    const rightCount = xPositions.filter(x => x > midX + 30).length;
    const isMultiColumn = leftCount > 20 && rightCount > 20;

    const rawPageText = items.map(it => it.str).join(' ');
    const pageSentences = tokenizeSentences(rawPageText).map((s, idx) => ({
      ...s,
      page: pageNum,
      id: `P${pageNum}_S${idx + 1}`
    }));

    totalSentences += pageSentences.length;
    pageStats.push({
      page: pageNum,
      isMultiColumn,
      charCount: rawPageText.length,
      sentenceCount: pageSentences.length,
      sampleSentence: pageSentences[0]?.text?.slice(0, 90) || 'None'
    });
  }

  console.log('Page-by-page extraction results:');
  console.table(pageStats);
  return { numPages: pdfDoc.numPages, totalSentences, pageStats };
}

async function testDocx(docxPath) {
  console.log(`\n==================================================`);
  console.log(`TESTING REAL DOCX: ${path.basename(docxPath)}`);
  console.log(`==================================================`);
  
  const buffer = fs.readFileSync(docxPath);
  const result = await mammoth.extractRawText({ buffer });
  const rawText = result.value;
  const messages = result.messages;
  
  const sentences = tokenizeSentences(rawText).map((s, idx) => ({
    ...s,
    page: null, // DOCX has no fixed pagination
    id: `S${idx + 1}`
  }));

  console.log(`Total Characters: ${rawText.length}`);
  console.log(`Total Sentences Extracted: ${sentences.length}`);
  console.log(`Warnings/Messages from parser: ${messages.length}`);
  console.log(`Sample Sentence 1 (page: null):`, sentences[0]?.text?.slice(0, 100));
  console.log(`Sample Sentence 2 (page: null):`, sentences[1]?.text?.slice(0, 100));
  
  return { charCount: rawText.length, sentenceCount: sentences.length, warnings: messages };
}

async function run() {
  const samplePdf = 'D:/research paper(models)/AI-driven Anomaly Detection Model.pdf';
  const sampleDocx = 'D:/PINOCCHIO/reports/MAJOR_PROJECT_SYNOPSIS_REPORT.docx';
  
  if (fs.existsSync(samplePdf)) {
    await testPdf(samplePdf);
  } else {
    console.log('Sample PDF not found at', samplePdf);
  }

  if (fs.existsSync(sampleDocx)) {
    await testDocx(sampleDocx);
  } else {
    console.log('Sample DOCX not found at', sampleDocx);
  }
}

run().catch(console.error);
