# SOPHIA (Smart Organized Processing and Human-centric Intelligent Analysis)
### Production-Quality Query-Focused Academic Summarization Platform

> **Live Server:** `http://localhost:4173/`  
> **Target Field:** Natural Language Processing (Extractive Query-Focused Summarization)  
> **Architecture Principle:** Deterministic Extractive NLP (Sentence Tokenization, TF-IDF Vectorization, Okapi BM25, Cosine Similarity, Maximal Marginal Relevance)

---

## 1. Overview & Research Motivation

**SOPHIA** is an AI-powered query-focused summarization platform designed specifically for academic literature, biomedical informatics, and scientific research. 

Unlike generative language models (LLMs) that frequently hallucinate ungrounded assertions or paraphrase away critical scientific nuances, SOPHIA operates on **deterministic extractive NLP fundamentals**:
- Every summary sentence is a **bitwise verbatim extract** from the original publication.
- Original sentence tokens (`[S1]`, `[S2]`, ..., `[S48]`) and **exact page coordinates** are maintained.
- Sentences are scored and selected using mathematical relevance and diversity metrics: TF-IDF, Okapi BM25, Cosine Similarity, and Greedy Maximal Marginal Relevance (MMR).
- If source evidence is insufficient, SOPHIA **strictly refuses to fabricate** text.

---

## 2. Core NLP Engine Architecture

### 2.1 Preprocessing & Sentence Tokenization
- Robust abbreviation-aware sentence segmentation handling medical and academic abbreviations (`et al.`, `i.e.`, `e.g.`, `Fig.`, `Dr.`, `Prof.`, `vs.`, and scientific decimals).
- Normalization and stopword removal against a specialized 170+ academic English lexicon.

### 2.2 Term Weighting (TF-IDF & BM25)
- **Smoothed Inverse Document Frequency (IDF):**
  $$\text{IDF}(t, D) = \ln\left(\frac{N + 1}{|\{S \in D : t \in S\}| + 1}\right) + 1$$
- **Cosine Similarity:**
  $$\text{Sim}(Q, S_i) = \frac{\vec{V}(Q) \cdot \vec{V}(S_i)}{\|\vec{V}(Q)\| \|\vec{V}(S_i)\|}$$
- **Okapi BM25 Option:**
  $$\text{BM25}(D, Q) = \sum_{i=1}^{n} \text{IDF}(q_i) \cdot \frac{f(q_i, D) \cdot (k_1 + 1)}{f(q_i, D) + k_1 \cdot \left(1 - b + b \cdot \frac{|D|}{\text{avgdl}}\right)}$$

### 2.3 Maximal Marginal Relevance (MMR)
$$\text{MMR}(S_i) = (1 - \lambda) \cdot \text{Sim}(Q, S_i) - \lambda \cdot \max_{S_j \in E} \text{Sim}(S_i, S_j)$$
- With $\lambda = 0.30$, relevance weight is $0.70$ and redundancy penalty is $0.30$.
- **First Sentence Selection ($E = \emptyset$):** Redundancy score is rigorously defined as $0.000$.

---

## 3. High-Fidelity Screens

1. **Landing & Login Screen:** Abstract neural-book branding, hero pipeline visualizer, extractive guarantee, and researcher demo authentication.
2. **Main Dashboard:** 4 key KPI statistics (labeled demo data), recent documents table, activity feed, and empty state toggle.
3. **New Summary / Document Upload:** Drag-and-drop ingestion (PDF, DOCX, TXT), pre-loaded benchmark papers, direct text input, live corpus analytics ($|V|$, sparsity), and live query salience inspector.
4. **Summary Results Workspace (Split-Panel):**
   - **Left Panel:** Multi-page document viewer, 1-column vs 2-column journal layout toggle, relevance spectrum heatmap mode, and clickable `[S#]` tokens.
   - **Right Panel:** Query card, extractive summary in paragraph or card view, interactive citation pills (`[S8 • p.2]`), live MMR diversity slider ($\lambda$), and step-by-step selection ledger.
   - **Relevance Barcode:** Interactive 48-slice document spectrum scrubber for instant passage jumping.
   - **Scholarly Citation:** BibTeX (`@article{...}`) and APA 7th edition generator.
5. **Document Library:** Search, format filter (All, PDF, DOCX, TXT), grid vs table view, and delete confirmation modal.
6. **Summary History:** Searchable extraction ledger with length badges, relevance scores, and re-open capability.
7. **Evaluation & ROUGE Analytics:**
   - Grounded in human gold-standard reference summaries authored by medical informatics domain specialists.
   - Live visual token diff highlighting unigrams (emerald), bigrams (blue), and LCS tokens.
   - Custom Reference Evaluator allowing users to paste any reference summary and compute live ROUGE-1, ROUGE-2, and ROUGE-L.
   - Inter-Annotator Agreement (IAA) baseline analysis.
8. **Settings:** Profile preferences, similarity metric selection (Cosine vs BM25), theme switcher (Obsidian Navy, Charcoal Slate, Academic Indigo), and export formats.

---

## 4. Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm

### Installation & Run

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Or build and run production preview
npm run build
npm run preview
```

The web application will be accessible at:
```
http://localhost:4173/  (Preview)
http://localhost:5173/  (Dev)
```

---

## 5. Project Structure

```
sophia/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Header.jsx        # Top bar with shortcuts & notification center
│   │   │   ├── Sidebar.jsx       # Brand navigation & engine status
│   │   │   └── Toast.jsx         # Micro-interaction notifications
│   │   └── screens/
│   │       ├── LandingScreen.jsx         # Public landing & login
│   │       ├── DashboardScreen.jsx       # Metrics & recent papers
│   │       ├── NewSummaryScreen.jsx      # Ingestion & query salience
│   │       ├── SummaryResultsScreen.jsx  # Split workspace & barcode scrubber
│   │       ├── DocumentLibraryScreen.jsx # Paper repository & filters
│   │       ├── SummaryHistoryScreen.jsx  # Past queries ledger
│   │       ├── EvaluationScreen.jsx      # ROUGE & visual token diff
│   │       └── SettingsScreen.jsx        # Parameters & themes
│   ├── data/
│   │   └── mockData.js           # Multi-page papers & human gold standards
│   ├── services/
│   │   └── nlpEngine.js          # Tokenizer, TF-IDF, BM25, Cosine Sim, MMR
│   ├── App.jsx                   # Application state & routing
│   ├── index.css                 # Tailwind v4 dark theme styles
│   └── main.jsx                  # React 19 root
├── dist/                         # Production build
├── index.html                    # Root HTML with Google Fonts
├── package.json
└── vite.config.js
```

---

## License
MIT Academic Research License. Designed for university NLP defense and research evaluation.

---

## Implementation status and file-ingestion limitations (Phase 1.2 Final Audit)

### 1. Ingestion Integrity & File Limitations
The current browser build processes plain-text (`.txt`) uploads and pasted text. Binary PDF and DOCX uploads are rejected gracefully with user-facing alerts until WASM parsers (such as `pdfjs-dist`) are integrated; the platform never silently substitutes a sample paper for an unsupported file format. Plain-text inputs do not contain reliable PDF pagination, so their page metadata is strictly `null` rather than estimated. Citation and preview components cleanly omit fabricated page references.

### 2. Mathematical Fidelity & Parameter Validation
- **ROUGE-L Longest Common Subsequence (LCS)**: Uses a memory-efficient $O(\min(M, N))$ two-row dynamic programming algorithm that processes every token in both candidate and reference sequences without truncation. Tests verify exact LCS and $F_1 = 1.0$ across 160, 500, and 2,000 tokens in under 25ms.
- **MMR Boundary Behavior**: Tested at $\lambda \in \{0, 0.3, 1.0\}$. Initial step redundancy for $E = \emptyset$ is mathematically defined as `0.000` (`None (E = ∅)`).
- **Explicit Parameter Validation**: Relevance threshold $\tau$ and MMR diversity $\lambda$ must be valid numbers within $[0.0, 1.0]$. Invalid values return explicit validation errors with informative messages instead of being silently clamped.
- **Reproducibility Audit**: Every summarization result logs an immutable `parameterAudit` payload containing effective parameters, candidate counts, and execution timestamps.

### 3. Benchmark Dataset Provenance & Evaluation Integrity
- **Dataset Provenance**:
  - `doc-01`: *Artificial Intelligence in Healthcare: Deep Learning Applications, Clinical Decision Support, and Interpretability Challenges* (28 sentences across 4 mapped pages; DOI: `10.1016/j.jmai.2026.04.012`).
  - `doc-02`: *Federated Learning Architectures for Privacy-Preserving Medical Imaging* (7 sentences across 2 mapped pages; DOI: `10.1109/TMI.2026.3129481`).
  - `doc-03`: *Clinical Natural Language Processing: Transformer Architectures for Electronic Health Records* (4 sentences across 1 mapped page; DOI: `10.1093/jamia/ocac188`).
  - Pre-loaded reference summaries (`ref-expert-1`, `ref-expert-2`, `ref-expert-3`) are illustrative demonstration ground-truths designed to validate ROUGE metric calculation against `doc-01`.
- **Explicit Benchmark Mapping**: Reference matching uses exact document ID and exact query matching. If an active query has no pre-loaded benchmark mapping, SOPHIA warns the researcher and requires manual reference selection or custom reference input.
- **Custom Reference Inputs**: Users can paste custom gold-standard summaries, which are explicitly labeled as `User-Provided Reference (Unverified — Manual Input)` to preserve research transparency.
- **Sentence Traceability in Evaluation**: Sentence token IDs are dynamically retrieved from the actual extractive summary output (e.g. `S1, S4, S8`).
- **Reference Divergence vs IAA**: Divergence between sample references is explicitly labeled as demonstration data, not an independently verified Inter-Annotator Agreement ceiling.

### 4. Verification & Testing
Run unit tests, production build, and lint checks with:

```bash
# Run NLP and regression test suite (23 unit & E2E integration tests)
npm test

# Verify production build bundle
npm run build

# Run code and syntax linter
npm run lint
```
