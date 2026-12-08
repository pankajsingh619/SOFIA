import fs from 'fs';
import path from 'path';

const fixDir = 'D:/Sophia/tests/fixtures';
if (!fs.existsSync(fixDir)) {
  fs.mkdirSync(fixDir, { recursive: true });
}

// 1. Empty file
fs.writeFileSync(path.join(fixDir, 'empty.txt'), '');

// 2. Corrupted PDF
fs.writeFileSync(path.join(fixDir, 'corrupted.pdf'), 'NOT_A_VALID_PDF_HEADER_JUST_CORRUPT_BYTES');

// 3. Unsupported format
fs.writeFileSync(path.join(fixDir, 'unsupported.jpg'), 'FAKE_JPG_BINARY_STREAM');

// 4. Valid TXT
const txtContent = `Artificial intelligence algorithms significantly enhance clinical workflows in modern medical centers.
Deep learning models trained on radiographic scans achieve high diagnostic sensitivity for pulmonary nodules.
Electronic health records contain longitudinal patient histories that enable early sepsis risk stratification.
Hospital informatics systems integrate clinical decision support to alert physicians of emergent telemetry anomalies.
Federated learning methods safeguard patient confidentiality by avoiding centralized medical record transfers.`;
fs.writeFileSync(path.join(fixDir, 'valid_sample.txt'), txtContent);

// 5. Valid real academic PDF
const sourcePdf = 'D:/research paper(models)/AI-driven Anomaly Detection Model.pdf';
if (fs.existsSync(sourcePdf)) {
  fs.copyFileSync(sourcePdf, path.join(fixDir, 'valid_sample.pdf'));
}

// 6. Valid real academic DOCX
const sourceDocx = 'D:/PINOCCHIO/reports/MAJOR_PROJECT_SYNOPSIS_REPORT.docx';
if (fs.existsSync(sourceDocx)) {
  fs.copyFileSync(sourceDocx, path.join(fixDir, 'valid_sample.docx'));
}

// 7. Oversized file (26 MB)
const oversizedPath = path.join(fixDir, 'oversized.txt');
const chunk = Buffer.alloc(1024 * 1024, 'A'); // 1MB
const fd = fs.openSync(oversizedPath, 'w');
for (let i = 0; i < 26; i++) {
  fs.writeSync(fd, chunk);
}
fs.closeSync(fd);

console.log('Fixtures created:');
const files = fs.readdirSync(fixDir);
files.forEach(f => {
  const stat = fs.statSync(path.join(fixDir, f));
  console.log(` - ${f} (${(stat.size / 1024).toFixed(1)} KB)`);
});
