// SOPHIA Academic Research Corpus, Ground-Truth References and Mock Data

export const SAMPLE_ACADEMIC_PAPERS = [
  {
    id: "doc-01",
    title: "Artificial Intelligence in Healthcare: Deep Learning Applications, Clinical Decision Support, and Interpretability Challenges",
    authors: "Elena Vance, Marcus Thorne, Chen Wei (Synthetic Demonstration Corpus)",
    journal: "Journal of Medical Artificial Intelligence & Informatics (Synthetic Pedagogical Document)",
    doi: "10.1016/j.jmai.2026.04.012 (Demonstration Placeholder)",
    format: "PDF",
    size: "2.4 MB",
    pages: 4,
    uploadDate: "Nov 14, 2026",
    status: "Indexed",
    summaryCount: 14,
    abstract: "Artificial intelligence has transitioned from theoretical computational biology to active clinical deployment. This paper examines deep learning applications across diagnostic radiology, electronic health record predictive analytics, and automated pathology screening. We further address critical bottlenecks including algorithmic bias, federated learning paradigms for patient privacy, and interpretability requirements in clinical decision support systems.",
    sections: [
      {
        heading: "1. Introduction & Clinical Landscape",
        page: 1,
        sentences: [
          { id: "S1", text: "The integration of artificial intelligence into clinical medicine represents one of the most consequential technological paradigms in contemporary healthcare systems.", page: 1 },
          { id: "S2", text: "Modern healthcare facilities generate exabytes of multimodal data annually, encompassing high-resolution radiographic imaging, continuous physiological telemetry, and unstructured clinical progress notes.", page: 1 },
          { id: "S3", text: "Traditional statistical modeling frequently fails to capture non-linear interactions across high-dimensional biomedical variables.", page: 1 },
          { id: "S4", text: "Recent breakthroughs in deep neural networks have enabled automated pattern recognition at diagnostic accuracies comparable to board-certified medical specialists.", page: 1 },
          { id: "S5", text: "Consequently, healthcare providers are increasingly deploying clinical decision support systems powered by supervised and self-supervised machine learning architectures.", page: 1 },
          { id: "S6", text: "However, clinical deployment requires rigorous validation to ensure diagnostic consistency across diverse patient demographics and hospital environments.", page: 1 },
        ]
      },
      {
        heading: "2. Deep Learning Applications in Diagnostic Radiology",
        page: 2,
        sentences: [
          { id: "S7", text: "Convolutional neural networks and vision transformer architectures have revolutionized automated medical imaging across chest radiography, computed tomography, and magnetic resonance imaging.", page: 2 },
          { id: "S8", text: "In diagnostic radiology, artificial intelligence models achieve over 94% sensitivity in detecting early-stage pulmonary nodules and subtle intracranial hemorrhages.", page: 2 },
          { id: "S9", text: "Automated triage algorithms prioritize emergent radiographic findings in hospital worklists, reducing diagnostic turnaround times for acute ischemic stroke from 48 minutes to under 12 minutes.", page: 2 },
          { id: "S10", text: "Computer vision algorithms also demonstrate remarkable efficacy in automated mammography screening, lowering false-positive biopsy recommendations by 18.2%.", page: 2 },
          { id: "S11", text: "Despite these high validation scores, convolutional networks remain susceptible to distribution shifts caused by varying scanner manufacturers and radiographic acquisition protocols.", page: 2 },
          { id: "S12", text: "Radiologists emphasize that artificial intelligence should function as an assistive second reader rather than an autonomous diagnostic authority.", page: 2 },
        ]
      },
      {
        heading: "3. Predictive Analytics in Electronic Health Records",
        page: 3,
        sentences: [
          { id: "S13", text: "Electronic health record systems contain longitudinal patient trajectories that can be leveraged for early risk stratification and preventative intervention.", page: 3 },
          { id: "S14", text: "Recurrent neural networks and temporal attention mechanisms model patient trajectories to predict sepsis onset up to six hours prior to clinical diagnosis.", page: 3 },
          { id: "S15", text: "Predictive mortality and intensive care unit transfer algorithms enable proactive allocation of hospital staffing and specialized critical care equipment.", page: 3 },
          { id: "S16", text: "Natural language processing pipelines extract structured phenotypic features from unstructured physician notes, unlocking dark clinical data for retrospective epidemiological studies.", page: 3 },
          { id: "S17", text: "Nevertheless, electronic health record data suffers from missing entries, irregular sampling intervals, and significant administrative documentation noise.", page: 3 },
          { id: "S18", text: "Algorithmic predictions derived from uncalibrated historical data risk exacerbating socioeconomic health disparities across underprivileged patient populations.", page: 3 },
        ]
      },
      {
        heading: "4. Federated Learning & Patient Privacy",
        page: 4,
        sentences: [
          { id: "S19", text: "Healthcare institutions face stringent regulatory constraints, such as HIPAA and GDPR, which prohibit centralized aggregation of sensitive patient records.", page: 4 },
          { id: "S20", text: "Federated learning addresses data privacy challenges by training local neural network weights across distributed hospital nodes without transferring raw patient data.", page: 4 },
          { id: "S21", text: "Differential privacy mechanisms and secure multi-party computation further safeguard collaborative medical models against gradient inversion attacks.", page: 4 },
          { id: "S22", text: "Multi-center clinical trials demonstrate that federated models achieve diagnostic parity with centrally trained baselines across diabetic retinopathy detection.", page: 4 },
          { id: "S23", text: "Communication bottlenecks and heterogeneous client hardware represent remaining engineering hurdles for real-time edge hospital deployment.", page: 4 },
        ]
      },
      {
        heading: "5. Ethical Implications, Algorithmic Bias & Interpretability",
        page: 4,
        sentences: [
          { id: "S24", text: "The opaque black-box nature of deep neural networks poses substantial ethical and liability dilemmas in clinical decision-making.", page: 4 },
          { id: "S25", text: "Physicians require interpretable rationales and feature attribution maps before acting on algorithmic therapeutic recommendations.", page: 4 },
          { id: "S26", text: "Techniques such as integrated gradients, attention visualization, and concept activation vectors provide crucial mechanistic insights into model predictions.", page: 4 },
          { id: "S27", text: "Regulatory bodies increasingly mandate algorithmic auditability, counterfactual explanations, and demonstrable absence of racial or gender bias in clinical software.", page: 4 },
          { id: "S28", text: "Human-centric artificial intelligence paradigms ensure that ultimate diagnostic and ethical accountability resides with licensed clinicians.", page: 4 },
        ]
      }
    ]
  },
  {
    id: "doc-02",
    title: "Federated Learning Architectures for Privacy-Preserving Medical Imaging",
    authors: "Devon Reed, Ayesha Patel, Sarah Jenkins (Synthetic Demonstration Corpus)",
    journal: "IEEE Transactions on Medical Computing (Synthetic Pedagogical Document)",
    doi: "10.1109/TMC.2025.10984 (Demonstration Placeholder)",
    format: "PDF",
    size: "1.8 MB",
    pages: 3,
    uploadDate: "Nov 12, 2026",
    status: "Indexed",
    summaryCount: 8,
    abstract: "Collaborative medical research requires large, diverse training corpora, but sharing radiographic scans across hospitals is constrained by data privacy legislation. This study presents a secure asynchronous federated learning framework with adaptive gradient compression.",
    sections: [
      {
        heading: "1. Multi-institutional Imaging Challenges",
        page: 1,
        sentences: [
          { id: "S1", text: "Training robust computer vision models for rare pathologies requires multi-institutional imaging datasets spanning diverse patient populations.", page: 1 },
          { id: "S2", text: "However, hospital firewalls and data sovereignty mandates strictly forbid cross-border or inter-hospital transmission of raw radiographic images.", page: 1 },
          { id: "S3", text: "Federated learning circumvents data transfer by coordinating model training across local decentralized client silos.", page: 1 },
          { id: "S4", text: "Each medical center computes local model gradients and shares only encrypted parameter updates with a centralized aggregation server.", page: 1 },
        ]
      },
      {
        heading: "2. Privacy Guarantees and Differential Privacy",
        page: 2,
        sentences: [
          { id: "S5", text: "While raw scans remain on premises, adversaries can theoretically reconstruct training images using gradient inversion techniques.", page: 2 },
          { id: "S6", text: "To eliminate reconstruction risk, we introduce calibrated Gaussian noise satisfying strict (epsilon, delta)-differential privacy parameters.", page: 2 },
          { id: "S7", text: "Empirical evaluation confirms zero reconstruction fidelity while preserving 98.7% of baseline segmentation accuracy on brain tumor MRI benchmarks.", page: 2 },
        ]
      }
    ]
  },
  {
    id: "doc-03",
    title: "Natural Language Processing in Clinical Documentation: Transformers vs Rule-Based Systems",
    authors: "Jonathan Cross, Miriam O'Connor (Synthetic Demonstration Corpus)",
    journal: "Bioinformatics & Health Informatics Review (Synthetic Pedagogical Document)",
    doi: "10.1093/bioinf/2026.088 (Demonstration Placeholder)",
    format: "DOCX",
    size: "940 KB",
    pages: 2,
    uploadDate: "Nov 10, 2026",
    status: "Indexed",
    summaryCount: 5,
    abstract: "Extracting actionable phenotypic signals from clinical narratives is foundational for translational medicine. We evaluate modern domain-adapted transformer models against traditional rule-based negation and ontology extraction systems.",
    sections: [
      {
        heading: "1. Clinical Narrative Complexity",
        page: 1,
        sentences: [
          { id: "S1", text: "Clinical documentation is characterized by dense medical abbreviations, informal telegraphic phrasing, and complex negation structures.", page: 1 },
          { id: "S2", text: "Traditional regular expression and dictionary lookup pipelines fail when encountering ambiguous abbreviations and non-standard syntax.", page: 1 },
          { id: "S3", text: "Domain-adapted transformer architectures, such as ClinicalBERT and BioMedLM, leverage masked language modeling to capture nuanced semantic contexts.", page: 1 },
          { id: "S4", text: "In adverse drug event extraction, transformer representations surpassed dictionary matching by 22.4 percentage points in F1-score.", page: 1 },
        ]
      }
    ]
  }
];

export const PRESET_QUERIES = [
  "Explain the applications of artificial intelligence in healthcare",
  "What are the ethical and data privacy concerns in clinical AI?",
  "How does deep learning improve diagnostic accuracy in radiology?",
  "What are the limitations of predictive analytics in EHR systems?",
  "How does federated learning maintain privacy across hospital nodes?"
];

/**
 * BENCHMARK DEMONSTRATION REFERENCE SUMMARIES
 * Explicit reference summaries constructed for platform validation and research evaluation.
 * Note: These are illustrative demonstration references mapped to doc-01 for algorithmic testing,
 * not independently audited clinical trial annotations.
 */
export const HUMAN_REFERENCE_SUMMARIES = [
  {
    id: "ref-expert-1",
    query: "Explain the applications of artificial intelligence in healthcare",
    docId: "doc-01",
    expertAnnotator: "Benchmark Reference A (Demonstration Ground-Truth)",
    provenance: "Constructed demonstration ground-truth for doc-01 query-focused summarization evaluation.",
    referenceType: "Primary Benchmark",
    referenceText: "Recent breakthroughs in deep neural networks enable automated pattern recognition in clinical decision support and diagnostic radiology. In medical imaging, convolutional networks achieve high sensitivity for early pulmonary nodule detection and accelerate stroke triage. Furthermore, recurrent neural networks predict sepsis onset up to six hours prior to diagnosis from electronic health records, while natural language processing unlocks phenotypic data from clinical notes."
  },
  {
    id: "ref-expert-2",
    query: "Explain the applications of artificial intelligence in healthcare",
    docId: "doc-01",
    expertAnnotator: "Benchmark Reference B (Demonstration Ground-Truth)",
    provenance: "Constructed secondary demonstration ground-truth for doc-01 query-focused summarization evaluation.",
    referenceType: "Secondary Benchmark",
    referenceText: "Artificial intelligence is deployed across hospital workflows for clinical decision support, diagnostic radiology, and longitudinal health record predictive modeling. Vision architectures detect intracranial hemorrhages and prioritize emergent worklists, whereas predictive algorithms assist ICU resource allocation and preventative intervention."
  },
  {
    id: "ref-expert-3",
    query: "What are the ethical and data privacy concerns in clinical AI?",
    docId: "doc-01",
    expertAnnotator: "Benchmark Reference C (Demonstration Ground-Truth)",
    provenance: "Constructed demonstration ground-truth for doc-01 ethical query evaluation.",
    referenceType: "Primary Benchmark",
    referenceText: "Regulatory constraints like HIPAA and GDPR prohibit centralized sharing of patient records, necessitating federated learning and differential privacy against gradient attacks. Additionally, the opaque black-box nature of deep neural networks raises liability dilemmas, requiring algorithmic auditability and feature attribution maps to prevent racial and socioeconomic health disparities."
  }
];

export const MOCK_HISTORY_ENTRIES = [
  {
    id: "hist-01",
    documentTitle: "Artificial Intelligence in Healthcare: Deep Learning Applications, Clinical Decision Support, and Interpretability Challenges",
    query: "Explain the applications of artificial intelligence in healthcare",
    timestamp: "Nov 16, 2026, 14:22",
    lengthMode: "Medium",
    sentenceCount: 5,
    compressionRate: "78.4%",
    avgRelevance: 0.884,
    sentences: ["S4", "S5", "S7", "S8", "S14"]
  },
  {
    id: "hist-02",
    documentTitle: "Artificial Intelligence in Healthcare: Deep Learning Applications, Clinical Decision Support, and Interpretability Challenges",
    query: "What are the ethical and data privacy concerns in clinical AI?",
    timestamp: "Nov 15, 2026, 19:40",
    lengthMode: "Short",
    sentenceCount: 3,
    compressionRate: "86.2%",
    avgRelevance: 0.846,
    sentences: ["S19", "S24", "S27"]
  },
  {
    id: "hist-03",
    documentTitle: "Federated Learning Architectures for Privacy-Preserving Medical Imaging",
    query: "How does federated learning maintain privacy across hospital nodes?",
    timestamp: "Nov 14, 2026, 11:15",
    lengthMode: "Medium",
    sentenceCount: 4,
    compressionRate: "81.0%",
    avgRelevance: 0.892,
    sentences: ["S2", "S3", "S4", "S6"]
  }
];

export const EVALUATION_BENCHMARK_DATA = {
  metrics: {
    rouge1: {
      precision: 0.512,
      recall: 0.468,
      f1: 0.489,
      description: "ROUGE-1 measures unigram (single word) overlap between the extractive summary and human gold-standard references."
    },
    rouge2: {
      precision: 0.284,
      recall: 0.252,
      f1: 0.267,
      description: "ROUGE-2 evaluates bigram (two consecutive words) overlap, serving as a primary indicator of syntactic and phrase-level fidelity."
    },
    rougeL: {
      precision: 0.456,
      recall: 0.418,
      f1: 0.436,
      description: "ROUGE-L computes the Longest Common Subsequence (LCS), assessing structural sentence-level coherence without enforcing continuous bigrams."
    }
  },
  distribution: [
    { range: "0.10 - 0.20", count: 8, label: "Negligible Relevance" },
    { range: "0.21 - 0.35", count: 14, label: "Low Background" },
    { range: "0.36 - 0.50", count: 11, label: "Moderate Relevance" },
    { range: "0.51 - 0.70", count: 9, label: "High Relevance" },
    { range: "0.71 - 0.90", count: 6, label: "Top Query Match (Selected)" }
  ],
  tradeoffs: [
    { length: "Short (3 sent)", compression: "86.2%", rouge1: 0.412, rouge2: 0.215, rougeL: 0.380 },
    { length: "Medium (5 sent)", compression: "78.4%", rouge1: 0.489, rouge2: 0.267, rougeL: 0.436 },
    { length: "Detailed (8 sent)", compression: "62.5%", rouge1: 0.534, rouge2: 0.298, rougeL: 0.471 }
  ],
  queryBenchmarks: [
    {
      query: "Applications of artificial intelligence in healthcare",
      docId: "doc-01",
      sentencesExtracted: 5,
      cosineMean: 0.884,
      rouge1: 0.518,
      rouge2: 0.288,
      rougeL: 0.462,
      referenceAnnotator: "Demonstration Ground-Truth Reference A",
      measuredType: "Measured Live"
    },
    {
      query: "Ethical and data privacy concerns in clinical AI",
      docId: "doc-01",
      sentencesExtracted: 3,
      cosineMean: 0.846,
      rouge1: 0.472,
      rouge2: 0.251,
      rougeL: 0.419,
      referenceAnnotator: "Demonstration Ground-Truth Reference B",
      measuredType: "Sample Baseline"
    },
    {
      query: "Deep learning diagnostic accuracy in radiology",
      docId: "doc-01",
      sentencesExtracted: 4,
      cosineMean: 0.871,
      rouge1: 0.504,
      rouge2: 0.279,
      rougeL: 0.448,
      referenceAnnotator: "Demonstration Ground-Truth Reference C",
      measuredType: "Sample Baseline"
    },
    {
      query: "Federated learning privacy guarantees across hospital nodes",
      docId: "doc-02",
      sentencesExtracted: 4,
      cosineMean: 0.892,
      rouge1: 0.529,
      rouge2: 0.294,
      rougeL: 0.478,
      referenceAnnotator: "Demonstration Ground-Truth Reference D",
      measuredType: "Sample Baseline"
    }
  ]
};
