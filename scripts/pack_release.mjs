import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const srcDir = 'D:/Sophia';
const destDir = 'C:/Users/user/Sophia';

console.log('1. Syncing D:/Sophia -> C:/Users/user/Sophia...');

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.endsWith('.zip')) {
      continue;
    }

    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

copyDirRecursive(srcDir, destDir);
console.log('Sync complete.');

console.log('2. Building in C:/Users/user/Sophia...');
execSync('npm run build', { cwd: destDir, stdio: 'inherit' });

console.log('3. Packaging fresh ZIPs...');
const zipTargets = [
  'D:/Sophia/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/Sophia/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/SOPHIA_Extractive_NLP_Platform.zip',
  'C:/Users/user/OneDrive/Desktop/SOPHIA_Extractive_NLP_Platform.zip'
];

// Package D:/Sophia contents into zip using powershell Compress-Archive
const psCmd = `Compress-Archive -Path 'D:\\Sophia\\src', 'D:\\Sophia\\public', 'D:\\Sophia\\tests', 'D:\\Sophia\\scripts', 'D:\\Sophia\\evidence', 'D:\\Sophia\\report', 'D:\\Sophia\\package.json', 'D:\\Sophia\\package-lock.json', 'D:\\Sophia\\vite.config.js', 'D:\\Sophia\\index.html', 'D:\\Sophia\\.oxlintrc.json', 'D:\\Sophia\\README.md' -DestinationPath 'D:\\Sophia\\temp_archive.zip' -Force`;
execSync(`powershell -Command "${psCmd}"`, { stdio: 'inherit' });

for (const target of zipTargets) {
  fs.copyFileSync('D:/Sophia/temp_archive.zip', target);
  const stat = fs.statSync(target);
  console.log(`Saved: ${target} (${stat.size} bytes)`);
}

fs.unlinkSync('D:/Sophia/temp_archive.zip');
console.log('All archives updated successfully.');
