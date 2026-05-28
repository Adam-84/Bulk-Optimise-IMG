/**
 * Sur Windows, l'extraction via extract-zip peut échouer silencieusement.
 * Ce script vérifie electron.exe et extrait depuis le cache si nécessaire.
 */
const { execSync, existsSync, readdirSync, writeFileSync } = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const electronDir = path.join(root, 'node_modules', 'electron');

if (!existsSync(electronDir)) {
  process.exit(0);
}

const distDir = path.join(electronDir, 'dist');
const platformPath = process.platform === 'win32' ? 'electron.exe' : 'electron';
const electronBin = path.join(distDir, platformPath);

function findCachedZip() {
  const cacheRoot = path.join(os.homedir(), 'AppData', 'Local', 'electron', 'Cache');
  if (!existsSync(cacheRoot)) return null;

  const { version } = require(path.join(electronDir, 'package.json'));
  const zipName = `electron-v${version}-win32-x64.zip`;

  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const found = walk(full);
        if (found) return found;
      } else if (entry.name === zipName) {
        return full;
      }
    }
    return null;
  }

  return walk(cacheRoot);
}

function finishInstall() {
  writeFileSync(path.join(electronDir, 'path.txt'), platformPath);
}

if (existsSync(electronBin)) {
  finishInstall();
  process.exit(0);
}

try {
  execSync('node install.js', { cwd: electronDir, stdio: 'inherit' });
} catch {
  /* install.js peut échouer partiellement */
}

if (existsSync(electronBin)) {
  finishInstall();
  process.exit(0);
}

if (process.platform === 'win32') {
  const zipPath = findCachedZip();
  if (!zipPath) {
    console.warn(
      '[optimise-img] Electron incomplet : relancez « npm install » avec une connexion Internet.'
    );
    process.exit(0);
  }

  console.log('[optimise-img] Extraction Electron (Windows)…');
  execSync(
    `powershell -NoProfile -Command "Expand-Archive -Path '${zipPath.replace(/'/g, "''")}' -DestinationPath '${distDir.replace(/'/g, "''")}' -Force"`,
    { stdio: 'inherit' }
  );

  if (existsSync(electronBin)) {
    finishInstall();
    console.log('[optimise-img] Electron prêt.');
  } else {
    console.warn('[optimise-img] electron.exe introuvable après extraction.');
  }
}
