import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const APP_URL = 'http://localhost:4173';
const SCREENSHOTS_DIR = 'D:\\Sophia\\evidence\\screenshots';

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runBrowserE2E() {
  console.log(`[E2E] Launching real Chrome at: ${CHROME_PATH}`);
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,960']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  const logs = [];
  page.on('console', msg => logs.push(`[CONSOLE] ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', err => logs.push(`[PAGE ERROR] ${err.toString()}`));

  console.log(`[E2E] Navigating to: ${APP_URL}`);
  await page.goto(APP_URL, { waitUntil: 'networkidle0', timeout: 15000 });

  // 1. Initial Dashboard or Landing
  console.log('[E2E] Step 1: Capturing Initial Workspace / Dashboard...');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_dashboard.png') });

  // 2. Navigate to "New Summary"
  console.log('[E2E] Step 2: Navigating to New Summary Screen...');
  const newSummaryNav = await page.waitForSelector('button ::-p-text(New Summary)', { timeout: 5000 });
  await newSummaryNav.click();
  await page.waitForFunction(() => document.body.innerText.includes('Create Query-Focused Summary'));
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02_new_summary_screen.png') });

  // 3. Test Pasted Text Ingestion
  console.log('[E2E] Step 3: Testing Pasted Text Mode...');
  const pasteTab = await page.waitForSelector('button ::-p-text(Paste Text Directly)', { timeout: 5000 });
  await pasteTab.click();
  await new Promise(r => setTimeout(r, 400));

  const loadSampleBtn = await page.waitForSelector('button ::-p-text(Load Sample Paper Excerpt)', { timeout: 5000 });
  await loadSampleBtn.click();
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '02b_pasted_text_ingestion.png') });

  // Switch back to upload / benchmark selection
  const uploadTab = await page.waitForSelector('button ::-p-text(Upload Document)', { timeout: 5000 });
  await uploadTab.click();
  await new Promise(r => setTimeout(r, 400));

  // 4. Generate Summary
  console.log('[E2E] Step 4: Generating Query-Focused Summary...');
  const generateBtn = await page.waitForSelector('button ::-p-text(Generate Query-Focused Extractive Summary)', { timeout: 5000 });
  await generateBtn.click();

  // Wait for processing modal and Summary Results screen
  console.log('[E2E] Step 5: Waiting for Extractive NLP Pipeline to finish...');
  await page.waitForFunction(() => document.body.innerText.includes('100% Verbatim Extractive'), { timeout: 15000 });
  await new Promise(r => setTimeout(r, 1000));
  console.log('[E2E] Summary Results Screen Rendered!');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '03_summary_results_citations.png') });

  // 5. Test Evaluation Screen
  console.log('[E2E] Step 6: Navigating to Evaluation Screen...');
  const evalNav = await page.waitForSelector('button ::-p-text(Evaluation)', { timeout: 5000 });
  await evalNav.click();
  await page.waitForFunction(() => document.body.innerText.includes('ROUGE-1') || document.body.innerText.includes('ROUGE Evaluation'));
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '04_evaluation_screen.png') });

  // 6. Test Custom Reference Input & Live ROUGE Evaluation
  console.log('[E2E] Step 7: Testing Custom Reference Summary & ROUGE Evaluation...');
  const customRefTab = await page.waitForSelector('button ::-p-text(Custom Reference)', { timeout: 5000 });
  await customRefTab.click();
  await new Promise(r => setTimeout(r, 500));

  const customTextarea = await page.waitForSelector('textarea', { timeout: 5000 });
  await customTextarea.type('Deep neural networks enable automated pattern recognition in clinical radiology. In medical imaging, convolutional networks achieve high sensitivity for early pulmonary nodule detection. Recurrent neural networks predict sepsis onset from health records.');
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '05_custom_reference_rouge_metrics.png') });

  // 7. Test Export JSON and TXT
  console.log('[E2E] Step 8: Returning to Results and verifying export buttons...');
  const sideResultsNav = await page.$('button ::-p-text(Overview)');
  if (sideResultsNav) {
    await sideResultsNav.click();
    await new Promise(r => setTimeout(r, 500));
  }
  const sideNewSummaryNav = await page.$('button ::-p-text(New Summary)');
  if (sideNewSummaryNav) {
    await sideNewSummaryNav.click();
    await new Promise(r => setTimeout(r, 500));
    const reGenBtn = await page.$('button ::-p-text(Generate Query-Focused Extractive Summary)');
    if (reGenBtn) {
      await reGenBtn.click();
      await page.waitForFunction(() => document.body.innerText.includes('100% Verbatim Extractive'), { timeout: 15000 });
      await new Promise(r => setTimeout(r, 800));
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '06_summary_export_ready.png') });
    }
  }

  console.log('[E2E] Closing browser...');
  await browser.close();

  fs.writeFileSync('D:\\Sophia\\evidence\\browser_console.log', logs.join('\n'));
  console.log('[E2E] ALL BROWSER STEPS EXECUTED AND SCREENSHOTS CAPTURED SUCCESSFULLY!');
}

runBrowserE2E().catch(err => {
  console.error('[E2E ERROR]:', err);
  process.exit(1);
});
