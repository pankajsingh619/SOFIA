import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const artifactReportPath = 'C:/Users/user/.gemini/antigravity/brain/88a0850e-2285-45db-b431-ea3385e986cd/SOPHIA_COMPLETE_SYSTEM_WORKING_REPORT.md';
const reportDir = 'D:/Sophia/report';
const screenshotsDir = path.join(reportDir, 'screenshots');

if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// 1. Read artifact markdown and transform image paths to relative ./screenshots/
let mdContent = fs.readFileSync(artifactReportPath, 'utf-8');

// Replace artifact absolute paths with relative ./screenshots/
mdContent = mdContent.replace(
  /\/C:\/Users\/user\/\.gemini\/antigravity\/brain\/88a0850e-2285-45db-b431-ea3385e986cd\/screenshots\//g,
  './screenshots/'
);

const mdTargetReport = path.join(reportDir, 'SOPHIA_PROJECT_REPORT.md');
const mdTargetReadme = path.join(reportDir, 'README.md');

fs.writeFileSync(mdTargetReport, mdContent, 'utf-8');
fs.writeFileSync(mdTargetReadme, mdContent, 'utf-8');
console.log(`Saved markdown report: ${mdTargetReport}`);

// 2. Generate an elegant, standalone, dark-themed HTML version of the report
// for immediate presentation viewing in Chrome / Edge / Firefox
const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SOPHIA — Project Report & Architecture Overview</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"
          onload="renderMathInElement(document.body, {delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}]});"></script>
  <style>
    :root {
      --bg: #070A11;
      --card-bg: #0D111C;
      --card-border: rgba(255, 255, 255, 0.08);
      --text: #F1F5F9;
      --text-muted: #94A3B8;
      --cyan: #22D3EE;
      --cyan-glow: rgba(34, 211, 238, 0.15);
      --emerald: #34D399;
      --blue: #38BDF8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      padding: 2.5rem 1.5rem;
    }
    .container {
      max-width: 980px;
      margin: 0 auto;
    }
    header {
      border-bottom: 1px solid var(--card-border);
      padding-bottom: 2rem;
      margin-bottom: 2.5rem;
    }
    .badge {
      display: inline-block;
      font-family: monospace;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      padding: 0.25rem 0.6rem;
      border-radius: 6px;
      background: var(--cyan-glow);
      color: var(--cyan);
      border: 1px solid rgba(34, 211, 238, 0.3);
      margin-bottom: 0.75rem;
    }
    h1 {
      font-size: 2.25rem;
      font-weight: 800;
      letter-spacing: -0.025em;
      margin-bottom: 0.5rem;
      color: #FFFFFF;
    }
    h2 {
      font-size: 1.4rem;
      font-weight: 700;
      letter-spacing: -0.015em;
      margin-top: 2.5rem;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid var(--card-border);
      color: #F8FAFC;
    }
    h3 {
      font-size: 1.15rem;
      font-weight: 600;
      margin-top: 1.5rem;
      margin-bottom: 0.5rem;
      color: var(--cyan);
    }
    p {
      margin-bottom: 1rem;
      color: #CBD5E1;
      font-size: 0.95rem;
    }
    ul, ol {
      margin-left: 1.5rem;
      margin-bottom: 1.25rem;
      color: #CBD5E1;
      font-size: 0.95rem;
    }
    li { margin-bottom: 0.4rem; }
    strong { color: #FFFFFF; font-weight: 600; }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85em;
      background: rgba(255, 255, 255, 0.06);
      padding: 0.2em 0.4em;
      border-radius: 4px;
      color: #E2E8F0;
    }
    pre {
      background: #0B0F19;
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 1rem;
      overflow-x: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, monospace;
      font-size: 0.85rem;
      color: #E2E8F0;
      margin-bottom: 1.5rem;
    }
    .card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card {
      background: #0B0F19;
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 1.25rem;
    }
    .stat-val {
      font-size: 1.75rem;
      font-weight: 800;
      font-family: monospace;
      color: #FFFFFF;
    }
    .stat-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--cyan);
      margin-top: 0.2rem;
    }
    .stat-desc {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
    .img-box {
      margin: 1.75rem 0;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--card-border);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
      background: #0B0F19;
    }
    .img-box img {
      width: 100%;
      height: auto;
      display: block;
    }
    .img-caption {
      padding: 0.6rem 1rem;
      font-size: 0.8rem;
      color: var(--text-muted);
      border-top: 1px solid var(--card-border);
      background: #080C14;
      font-family: monospace;
    }
    .note {
      border-left: 3px solid var(--cyan);
      background: rgba(34, 211, 238, 0.05);
      padding: 0.85rem 1.25rem;
      border-radius: 0 8px 8px 0;
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
    }
    .footer {
      border-top: 1px solid var(--card-border);
      padding-top: 2rem;
      margin-top: 3rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      display: flex;
      justify-content: space-between;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 1.5rem;
      font-size: 0.85rem;
    }
    th, td {
      padding: 0.75rem 1rem;
      text-align: left;
      border-bottom: 1px solid var(--card-border);
    }
    th {
      font-family: monospace;
      font-size: 0.75rem;
      text-transform: uppercase;
      color: var(--text-muted);
      background: rgba(255, 255, 255, 0.02);
    }
    tr:hover { background: rgba(255, 255, 255, 0.02); }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="badge">Academic Research Edition v2.4.1</div>
      <h1>SOPHIA — Project Report & Architecture Overview</h1>
      <p style="font-size: 1.05rem; color: #94A3B8;">
        Smart Organized Processing and Human-centric Intelligent Analysis • Deterministic Extractive Summarization Platform
      </p>
    </header>

    <div class="grid-2">
      <div class="stat-card">
        <div class="stat-val">100%</div>
        <div class="stat-label">Extractive Guarantee</div>
        <div class="stat-desc">Verbatim source sentences • Zero hallucination</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">23 / 23</div>
        <div class="stat-label">Automated Tests Passing</div>
        <div class="stat-desc">Pure dynamic programming LCS & MMR tie-breaking</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">0</div>
        <div class="stat-label">Linter Warnings & Errors</div>
        <div class="stat-desc">Checked across 29 files using oxlint</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">4 / 4</div>
        <div class="stat-label">Real Chrome Journeys Verified</div>
        <div class="stat-desc">Headless Chrome Puppeteer verification</div>
      </div>
    </div>

    <h2>1. Executive Summary & Core Value Proposition</h2>
    <p>
      Academic, scientific, and biomedical publications contain dense methodologies and empirical findings. Traditional Large Language Models (LLMs) frequently introduce subtle generative hallucinations, fabricate citations, and misrepresent statistics.
    </p>
    <p>
      <strong>SOPHIA</strong> solves this by guaranteeing <strong>100% verbatim extractive synthesis</strong>. Given an academic document and a user research query, SOPHIA scores and extracts sentences using deterministic vector space modeling and dynamic programming without third-party APIs or cloud models.
    </p>

    <div class="note">
      <strong>Core Guarantees:</strong>
      <ul>
        <li><strong>Zero Generative Hallucination:</strong> Sentences are extracted word-for-word from the original text.</li>
        <li><strong>Deterministic Reproducibility:</strong> Identical inputs strictly produce identical summaries.</li>
        <li><strong>Authentic Citations:</strong> Citations carry true page numbers (<code>[Page p, S#]</code>) when available, while pasted and plain TXT inputs strictly retain <code>page: null</code> (<code>[S#]</code>).</li>
        <li><strong>Refusal to Fabricate:</strong> When no sentence satisfies the relevance threshold, SOPHIA provides an informative mismatch screen rather than hallucinating content.</li>
      </ul>
    </div>

    <h2>2. System Architecture & Mathematical Formulations</h2>
    <div class="card">
      <h3>TF-IDF Coordinate Weighting</h3>
      <p>Normalized Term Frequency (TF) and smoothed Inverse Document Frequency (IDF):</p>
      <p>$$\\text{TF}(t, s) = \\frac{f_{t, s}}{\\sum_{t' \\in s} f_{t', s}}, \\quad \\text{IDF}(t, D) = \\ln\\left(1 + \\frac{|D|}{\\text{DF}(t)}\\right)$$</p>
      <p>Where coordinate weight is $w_{t, s} = \\text{TF}(t, s) \\times \\text{IDF}(t, D)$.</p>

      <h3>Cosine Similarity Relevance</h3>
      <p>Geometric relevance scoring between research query vector $\\mathbf{v}_q$ and sentence vector $\\mathbf{v}_s$:</p>
      <p>$$\\text{Sim}(q, s) = \\frac{\\mathbf{v}_q \\cdot \\mathbf{v}_s}{\\|\\mathbf{v}_q\\|_2 \\|\\mathbf{v}_s\\|_2} = \\frac{\\sum_{t \\in V} w_{t, q} \\cdot w_{t, s}}{\\sqrt{\\sum_{t \\in V} w_{t, q}^2} \\sqrt{\\sum_{t \\in V} w_{t, s}^2}}$$</p>

      <h3>Greedy Maximal Marginal Relevance (MMR)</h3>
      <p>Iteratively balances query relevance against information redundancy:</p>
      <p>$$s^* = \\arg\\max_{s_i \\in R \\setminus S} \\left[ \\lambda \\cdot \\text{Sim}(q, s_i) - (1 - \\lambda) \\max_{s_j \\in S} \\text{Sim}(s_i, s_j) \\right]$$</p>

      <h3>Memory-Efficient Two-Row ROUGE-L LCS Dynamic Programming</h3>
      <p>Eliminates matrix truncation limits using $O(2 \\cdot \\min(|C|, |R|))$ memory buffers, verified up to 2,000+ token sequences:</p>
      <p>$$R_{\\text{LCS}} = \\frac{\\text{LCS}(C, R)}{|R|}, \\quad P_{\\text{LCS}} = \\frac{\\text{LCS}(C, R)}{|C|}, \\quad F_{\\text{LCS}} = \\frac{(1 + \\beta^2) R_{\\text{LCS}} P_{\\text{LCS}}}{R_{\\text{LCS}} + \\beta^2 P_{\\text{LCS}}}$$</p>
    </div>

    <h2>3. Visual UI/UX Walkthrough with Captured Screenshots</h2>

    <h3>3.1 Overview Dashboard (5-Second Clarity)</h3>
    <p>Provides an immediate 5-second understanding: what the platform does, genuine corpus metrics, and direct action triggers.</p>
    <div class="img-box">
      <img src="./screenshots/01_dashboard.png" alt="Overview Dashboard">
      <div class="img-caption">Figure 1: Redesigned Overview Dashboard (evidence/presentation_evidence/01_dashboard.png)</div>
    </div>

    <h3>3.2 Guided New Summary Workflow</h3>
    <p>A guided 3-stage workflow: Source Selection (TXT upload or direct paste), Research Query input with live keyword grounding, and Summary Length Budget configuration.</p>
    <div class="img-box">
      <img src="./screenshots/02_new_summary_screen.png" alt="New Summary Guided Workflow">
      <div class="img-caption">Figure 2: 3-Stage Guided Summarization Screen (evidence/presentation_evidence/02_new_summary_screen.png)</div>
    </div>

    <div class="img-box">
      <img src="./screenshots/05_journeyB_pasted_text_grounding.png" alt="Pasted Text Ingestion & Grounding">
      <div class="img-caption">Figure 3: Active Source Keyword Grounding Strip (evidence/presentation_evidence/05_journeyB_pasted_text_grounding.png)</div>
    </div>

    <h3>3.3 Extractive Summary Results & Source Traceability</h3>
    <p>Prioritizes the extracted summary blocks with authentic citations. Clicking any citation tag reveals the inline Source Traceability Inspector.</p>
    <div class="img-box">
      <img src="./screenshots/03_journeyA_summary_citations.png" alt="Bundled Document Summary Results">
      <div class="img-caption">Figure 4: Extracted Sentences with Authentic Page Citations [Page 1, S1] (evidence/presentation_evidence/03_journeyA_summary_citations.png)</div>
    </div>

    <div class="img-box">
      <img src="./screenshots/06_journeyB_pasted_summary_citations.png" alt="Pasted Text Unpaginated Citations">
      <div class="img-caption">Figure 5: Pasted Text Unpaginated Citations [S#] (evidence/presentation_evidence/06_journeyB_pasted_summary_citations.png)</div>
    </div>

    <div class="img-box">
      <img src="./screenshots/10_journeyD_txt_summary_citations.png" alt="TXT Upload Citations">
      <div class="img-caption">Figure 6: Real TXT Upload Summary Citations (evidence/presentation_evidence/10_journeyD_txt_summary_citations.png)</div>
    </div>

    <h3>3.4 Relevance Threshold Failure & Controlled Recovery</h3>
    <p>When queries share insufficient vocabulary with the source text, SOPHIA refuses to fabricate content, offering a controlled retry button dynamically computed from the closest candidate.</p>
    <div class="img-box">
      <img src="./screenshots/08_journeyC_threshold_failure_guidance.png" alt="Threshold Failure Guidance">
      <div class="img-caption">Figure 7: Diagnostic Guidance Card with Highest Candidate Score (evidence/presentation_evidence/08_journeyC_threshold_failure_guidance.png)</div>
    </div>

    <div class="img-box">
      <img src="./screenshots/08b_journeyC_retry_success.png" alt="Threshold Retry Success">
      <div class="img-caption">Figure 8: Controlled Recovery Summary Extraction (evidence/presentation_evidence/08b_journeyC_retry_success.png)</div>
    </div>

    <h3>3.5 Quantitative Evaluation & ROUGE Benchmarking</h3>
    <p>Split into 3 distinct areas: Candidate Summary with lexical highlight overlay, Reference Summary (synthetic baseline or user textarea), and ROUGE-1/2/L Metric Cards.</p>
    <div class="img-box">
      <img src="./screenshots/04_journeyA_evaluation.png" alt="Evaluation Screen">
      <div class="img-caption">Figure 9: Evaluation Screen with ROUGE-1, ROUGE-2, and ROUGE-L Metrics (evidence/presentation_evidence/04_journeyA_evaluation.png)</div>
    </div>

    <h2>4. Presentation Runbook (Quick Commands)</h2>
    <pre><code># 1. Navigate to directory
cd D:\\Sophia

# 2. Start development server
npm run dev
# URL: http://localhost:5173/

# 3. Or start preview server
npm run preview
# URL: http://localhost:4173/

# 4. Verify test suites
npm test      # All 23 tests
npm run lint  # oxlint</code></pre>

    <div class="footer">
      <span>SOPHIA — Academic Research Summarizer v2.4.1</span>
      <span>Artifact Folder: D:\\Sophia\\report</span>
    </div>
  </div>
</body>
</html>
`;

const htmlTarget = path.join(reportDir, 'index.html');
fs.writeFileSync(htmlTarget, htmlContent, 'utf-8');
console.log(`Saved styled standalone HTML report: ${htmlTarget}`);

// 3. Mirror the entire report directory to C:/Users/user/Sophia/report
const mirrorReportDir = 'C:/Users/user/Sophia/report';
const mirrorScreenshotsDir = path.join(mirrorReportDir, 'screenshots');

if (!fs.existsSync(mirrorScreenshotsDir)) {
  fs.mkdirSync(mirrorScreenshotsDir, { recursive: true });
}

// Copy all files in reportDir to mirror
const reportFiles = fs.readdirSync(reportDir);
for (const file of reportFiles) {
  const fullPath = path.join(reportDir, file);
  if (fs.statSync(fullPath).isFile()) {
    fs.copyFileSync(fullPath, path.join(mirrorReportDir, file));
  }
}

// Copy SOPHIA_NLP_VIVA_GUIDE.md to artifact directory as well
const vivaMdSource = path.join(reportDir, 'SOPHIA_NLP_VIVA_GUIDE.md');
if (fs.existsSync(vivaMdSource)) {
  fs.copyFileSync(vivaMdSource, 'C:/Users/user/.gemini/antigravity/brain/88a0850e-2285-45db-b431-ea3385e986cd/SOPHIA_NLP_VIVA_GUIDE.md');
  console.log('Copied SOPHIA_NLP_VIVA_GUIDE.md to artifact directory');
}

// Copy all screenshot images to mirror
const screenshotFiles = fs.readdirSync(screenshotsDir);
for (const file of screenshotFiles) {
  fs.copyFileSync(path.join(screenshotsDir, file), path.join(mirrorScreenshotsDir, file));
}
console.log(`Mirrored report bundle to ${mirrorReportDir}`);

// 4. Update the distribution zip archives to include the new report folder!
console.log('4. Re-packaging fresh ZIP archives with report/ included...');
const psCmd = "Compress-Archive -Path 'D:\\Sophia\\src', 'D:\\Sophia\\public', 'D:\\Sophia\\tests', 'D:\\Sophia\\scripts', 'D:\\Sophia\\evidence', 'D:\\Sophia\\report', 'D:\\Sophia\\package.json', 'D:\\Sophia\\package-lock.json', 'D:\\Sophia\\vite.config.js', 'D:\\Sophia\\index.html', 'D:\\Sophia\\.oxlintrc.json', 'D:\\Sophia\\README.md' -DestinationPath 'D:\\Sophia\\temp_archive.zip' -Force";
execSync(`powershell -Command "${psCmd}"`, { stdio: 'inherit' });

const zipTargets = [
  'D:/Sophia/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/Sophia/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/OneDrive/Desktop/SOPHIA_Extractive_NLP_Platform.zip'
];

for (const target of zipTargets) {
  fs.copyFileSync('D:/Sophia/temp_archive.zip', target);
  const stat = fs.statSync(target);
  console.log(`Saved updated archive: ${target} (${stat.size} bytes)`);
}
fs.unlinkSync('D:/Sophia/temp_archive.zip');
console.log('All ZIP archives updated with report bundle.');
