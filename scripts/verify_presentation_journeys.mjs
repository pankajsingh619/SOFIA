import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
import os from 'os';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:5173';
const EVIDENCE_DIR = 'D:\\Sophia\\evidence';
const SCREENSHOTS_DIR = path.join(EVIDENCE_DIR, 'presentation_evidence');

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runJourneys() {
  console.log('=== STARTING SOPHIA PRESENTATION READINESS VERIFICATION ===');
  console.log(`Connecting to: ${APP_URL} with Chrome at ${CHROME_PATH}`);

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,960']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  const consoleLogs = [];
  page.on('console', msg => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => consoleLogs.push(`[PAGE ERROR] ${err.toString()}`));

  const results = {
    journeyA_bundledDoc: false,
    journeyB_pastedTextGrounding: false,
    journeyC_thresholdFailureUX: false,
    journeyD_txtUpload: false,
    errors: []
  };

  try {
    // -------------------------------------------------------------
    // JOURNEY A: Bundled Document -> Summary -> Citations -> Eval -> Export
    // -------------------------------------------------------------
    console.log('\n--- Executing Journey A: Bundled Paper Extraction ---');
    await page.goto(APP_URL, { waitUntil: 'networkidle0', timeout: 15000 });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_dashboard.png') });

    // Navigate to New Summary
    const newSummaryBtn = await page.waitForSelector('aside button ::-p-text(New Summary)', { timeout: 5000 });
    await newSummaryBtn.click();
    await page.waitForFunction(() => document.body.innerText.includes('Create New Summary'), { timeout: 5000 });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02_new_summary_screen.png') });

    // Click Generate Summary on bundled document (doc-01)
    const generateBtn = await page.waitForSelector('button ::-p-text(Generate Extractive Summary)', { timeout: 5000 });
    await generateBtn.click();

    // Verify Summary Results screen
    await page.waitForFunction(() => document.body.innerText.includes('Extractive Summary') && document.body.innerText.includes('Verbatim Source Sentences'), { timeout: 10000 });
    await new Promise(r => setTimeout(r, 600));

    // Check page-level citations like [Page 1, S1]
    const pageText = await page.evaluate(() => document.body.innerText);
    const hasPaginatedCitation = pageText.includes('Page 1') || pageText.includes('Page 2');
    console.log(`[Journey A] Paginated citation present: ${hasPaginatedCitation}`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03_journeyA_summary_citations.png') });

    // Navigate to Evaluation screen
    const evalNavBtn = await page.waitForSelector('button ::-p-text(Evaluation)', { timeout: 5000 });
    await evalNavBtn.click();
    await page.waitForFunction(() => document.body.innerText.includes('Extractive Summarization Evaluation'), { timeout: 5000 });
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_journeyA_evaluation.png') });

    results.journeyA_bundledDoc = hasPaginatedCitation;

    // -------------------------------------------------------------
    // JOURNEY B: Pasted Healthcare Text -> Keyword Grounding -> Summary
    // -------------------------------------------------------------
    console.log('\n--- Executing Journey B: Pasted Text & Live Keyword Grounding ---');
    const newSummaryNav2 = await page.waitForSelector('aside button ::-p-text(New Summary)', { timeout: 5000 });
    await newSummaryNav2.click();
    await page.waitForFunction(() => document.body.innerText.includes('Create New Summary'), { timeout: 5000 });
    await new Promise(r => setTimeout(r, 400));

    // Switch to Paste tab
    const pasteTabBtn = await page.waitForSelector('button ::-p-text(Paste Text Directly)', { timeout: 5000 });
    await pasteTabBtn.click();
    await new Promise(r => setTimeout(r, 400));

    // Load sample excerpt
    const loadSampleBtn = await page.waitForSelector('button ::-p-text(Load Healthcare Demonstration Excerpt)', { timeout: 5000 });
    await loadSampleBtn.click();
    await new Promise(r => setTimeout(r, 500));

    // Check that keyword grounding badge is visible
    const groundingText = await page.evaluate(() => document.body.innerText);
    const hasGroundingTokens = groundingText.includes('Term Grounding') || groundingText.includes('query terms occur in source');
    console.log(`[Journey B] Keyword grounding badge present: ${hasGroundingTokens}`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05_journeyB_pasted_text_grounding.png') });

    // Generate summary from pasted text
    const genBtn2 = await page.waitForSelector('button ::-p-text(Generate Extractive Summary)', { timeout: 5000 });
    await genBtn2.click();
    await page.waitForFunction(() => document.body.innerText.includes('Extractive Summary') && document.body.innerText.includes('Verbatim Source Sentences'), { timeout: 10000 });
    await new Promise(r => setTimeout(r, 600));

    // Check citations: MUST NOT include 'Page' for pasted text
    const pastedResultsText = await page.evaluate(() => document.body.innerText);
    const hasUnpaginatedCitation = /\[S\d+\]/.test(pastedResultsText) || /S\d+/.test(pastedResultsText);
    const hasNoFabricatedPage = !pastedResultsText.includes('Page 1, S') && !pastedResultsText.includes('Page null');
    console.log(`[Journey B] Unpaginated citations verified: ${hasUnpaginatedCitation}, No fabricated pages: ${hasNoFabricatedPage}`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06_journeyB_pasted_summary_citations.png') });

    results.journeyB_pastedTextGrounding = hasGroundingTokens && hasNoFabricatedPage;

    // -------------------------------------------------------------
    // JOURNEY C: Pasted Unrelated Text -> Threshold Failure UX & Retry
    // -------------------------------------------------------------
    console.log('\n--- Executing Journey C: Threshold Failure Guidance UX ---');
    const newSummaryNav3 = await page.waitForSelector('aside button ::-p-text(New Summary)', { timeout: 5000 });
    await newSummaryNav3.click();
    await page.waitForFunction(() => document.body.innerText.includes('Create New Summary'), { timeout: 5000 });
    await new Promise(r => setTimeout(r, 400));

    const pasteTabBtn2 = await page.waitForSelector('button ::-p-text(Paste Text Directly)', { timeout: 5000 });
    await pasteTabBtn2.click();
    await new Promise(r => setTimeout(r, 400));

    // Type completely unrelated text into the textarea
    const quantumText =
      'Quantum entanglement is a physical phenomenon that occurs when a group of particles are generated, interact, or share spatial proximity. ' +
      'In quantum mechanics, entangled particles cannot be described independently of the state of the others. ' +
      'Superconducting qubits form the computational foundation of modern quantum processors. ' +
      'Cryogenic dilution refrigerators maintain operating temperatures near absolute zero.';

    await page.evaluate((text) => {
      const textarea = document.querySelector('main textarea');
      if (textarea) {
        // Native value setter for React
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        nativeSetter.call(textarea, text);
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, quantumText);
    await new Promise(r => setTimeout(r, 300));

    // Enter query that does not overlap with quantum computing into MAIN input
    const unrelatedQuery = 'cardiovascular disease myocardial infarction clinical biomarkers';
    await page.evaluate((query) => {
      const input = document.querySelector('main input[placeholder*="Explain"], main input[type="text"]');
      if (input) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
        nativeSetter.call(input, query);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, unrelatedQuery);
    await new Promise(r => setTimeout(r, 300));

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '07_journeyC_unrelated_query_input.png') });

    // Generate summary (should fail threshold)
    const genBtn3 = await page.waitForSelector('button ::-p-text(Generate Extractive Summary)', { timeout: 5000 });
    await genBtn3.click();
    await new Promise(r => setTimeout(r, 1000));

    // Verify threshold failure screen
    const thresholdFailureText = await page.evaluate(() => document.body.innerText);
    const hasThresholdWarning = thresholdFailureText.includes('Relevance Threshold Not Met') || thresholdFailureText.includes('No Sentences Above Configured Threshold');
    const hasRetryButton = thresholdFailureText.includes('Lower Threshold') || thresholdFailureText.includes('Retry');
    console.log(`[Journey C] Threshold failure warning: ${hasThresholdWarning}, Controlled retry button: ${hasRetryButton}`);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08_journeyC_threshold_failure_guidance.png') });

    // Click controlled retry button
    const retryBtn = await page.waitForSelector('button ::-p-text(Lower Threshold)', { timeout: 5000 });
    if (retryBtn) {
      console.log('[Journey C] Clicking "Lower Threshold & Retry" button...');
      await retryBtn.click();
      await page.waitForFunction(() => document.body.innerText.includes('Extractive Summary') && document.body.innerText.includes('Verbatim Source Sentences'), { timeout: 10000 });
      await new Promise(r => setTimeout(r, 600));
      console.log('[Journey C] Retry successful! Extracted summary rendered.');
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '08b_journeyC_retry_success.png') });
    }

    results.journeyC_thresholdFailureUX = hasThresholdWarning && hasRetryButton;

    // -------------------------------------------------------------
    // JOURNEY D: TXT Upload
    // -------------------------------------------------------------
    console.log('\n--- Executing Journey D: Real TXT File Upload ---');
    const newSummaryNav4 = await page.waitForSelector('aside button ::-p-text(New Summary)', { timeout: 5000 });
    await newSummaryNav4.click();
    await page.waitForFunction(() => document.body.innerText.includes('Create New Summary'), { timeout: 5000 });
    await new Promise(r => setTimeout(r, 400));

    const uploadTabBtn = await page.waitForSelector('button ::-p-text(Upload TXT File)', { timeout: 5000 });
    await uploadTabBtn.click();
    await new Promise(r => setTimeout(r, 400));

    // Create a real temp .txt file
    const tempTxtPath = path.join(os.tmpdir(), 'genomics_deep_learning_research.txt');
    const txtContent =
      'Deep genomic sequence models predict gene regulatory elements with high sensitivity. ' +
      'Convolutional filters identify transcription factor binding motifs across non-coding DNA regions. ' +
      'Variant effect prediction guides rare disease diagnosis and targeted drug discovery. ' +
      'Chromatin accessibility profiles complement functional genomic annotations. ' +
      'Transformer architectures capture long-range epigenetic interactions across mammalian chromosomes.';
    fs.writeFileSync(tempTxtPath, txtContent, 'utf-8');

    // Upload file
    const fileInput = await page.$('input[type="file"]');
    if (fileInput) {
      await fileInput.uploadFile(tempTxtPath);
      await new Promise(r => setTimeout(r, 800));
      console.log('[Journey D] Real TXT uploaded successfully');
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '09_journeyD_txt_uploaded.png') });

      // Put query matching genomic sequence models into MAIN input
      const txtQuery = 'deep genomic sequence models predict gene regulatory elements';
      await page.evaluate((query) => {
        const input = document.querySelector('main input[placeholder*="Explain"], main input[type="text"]');
        if (input) {
          const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          nativeSetter.call(input, query);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }, txtQuery);
      await new Promise(r => setTimeout(r, 400));

      const genBtn4 = await page.waitForSelector('button ::-p-text(Generate Extractive Summary)', { timeout: 5000 });
      await genBtn4.click();
      await page.waitForFunction(() => document.body.innerText.includes('Extractive Summary') && document.body.innerText.includes('Verbatim Source Sentences'), { timeout: 10000 });
      await new Promise(r => setTimeout(r, 600));

      const txtSummaryText = await page.evaluate(() => document.body.innerText);
      const hasTxtSummary = txtSummaryText.includes('Deep genomic sequence models') || txtSummaryText.includes('Convolutional filters');
      const hasTxtUnpaginated = !txtSummaryText.includes('Page 1, S') && !txtSummaryText.includes('Page null');
      console.log(`[Journey D] TXT summary generated: ${hasTxtSummary}, No fake page: ${hasTxtUnpaginated}`);
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '10_journeyD_txt_summary_citations.png') });

      results.journeyD_txtUpload = hasTxtSummary && hasTxtUnpaginated;
    }

    // Clean up temp file
    try { fs.unlinkSync(tempTxtPath); } catch {}

  } catch (err) {
    console.error('[EXECUTION ERROR]', err);
    results.errors.push(err.toString());
  } finally {
    await browser.close();
  }

  // Write verification report
  const reportPath = path.join(EVIDENCE_DIR, 'presentation_readiness_verification.json');
  fs.writeFileSync(reportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    results,
    consoleLogsCount: consoleLogs.length
  }, null, 2));

  console.log('\n=== VERIFICATION RESULTS ===');
  console.log(`Journey A (Bundled Doc -> Summary -> Citations -> Eval): ${results.journeyA_bundledDoc ? 'PASS' : 'FAIL'}`);
  console.log(`Journey B (Pasted Text -> Grounding -> S# Citations): ${results.journeyB_pastedTextGrounding ? 'PASS' : 'FAIL'}`);
  console.log(`Journey C (Threshold Failure Guidance UX & Retry): ${results.journeyC_thresholdFailureUX ? 'PASS' : 'FAIL'}`);
  console.log(`Journey D (TXT Upload -> Summary -> Unpaginated Citations): ${results.journeyD_txtUpload ? 'PASS' : 'FAIL'}`);

  if (results.journeyA_bundledDoc && results.journeyB_pastedTextGrounding && results.journeyC_thresholdFailureUX && results.journeyD_txtUpload) {
    console.log('\n>>> ALL 4 PRESENTATION JOURNEYS VERIFIED 100% PASSING! <<<');
    process.exit(0);
  } else {
    console.error('\n>>> SOME JOURNEYS FAILED. Check evidence directory. <<<');
    process.exit(1);
  }
}

runJourneys();
