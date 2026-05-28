const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const sharp = require('sharp');

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const OUTPUT_DIR = 'optimized';

let mainWindow = null;

function createWindow() {
  const preloadPath = path.join(__dirname, 'preload.js');

  if (!fsSync.existsSync(preloadPath)) {
    console.error('Fichier preload introuvable :', preloadPath);
  }

  mainWindow = new BrowserWindow({
    width: 720,
    height: 640,
    minWidth: 520,
    minHeight: 480,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    autoHideMenuBar: true,
    title: 'Optimise Img',
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

function isImageFile(filename) {
  const ext = path.extname(filename).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 o';
  const units = ['o', 'Ko', 'Mo', 'Go'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** i;
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

async function listImageFiles(folderPath) {
  const entries = await fs.readdir(folderPath, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && isImageFile(e.name))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, 'fr'));
}

async function ensureOutputDir(folderPath) {
  const outDir = path.join(folderPath, OUTPUT_DIR);
  await fs.mkdir(outDir, { recursive: true });
  return outDir;
}

async function optimizeOne(inputPath, outputPath, maxWidth, quality) {
  const originalStat = await fs.stat(inputPath);

  await sharp(inputPath)
    .rotate()
    .resize(maxWidth, null, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality, effort: 4 })
    .toFile(outputPath);

  const newStat = await fs.stat(outputPath);

  return {
    originalBytes: originalStat.size,
    optimizedBytes: newStat.size,
  };
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Choisir un dossier d\'images',
  });

  if (result.canceled || result.filePaths.length === 0) {
    return { canceled: true };
  }

  const folderPath = result.filePaths[0];

  try {
    const files = await listImageFiles(folderPath);
    return { canceled: false, folderPath, fileCount: files.length, files };
  } catch (err) {
    return { canceled: false, folderPath, error: err.message };
  }
});

ipcMain.handle('optimize-images', async (event, { folderPath, maxWidth, quality }) => {
  if (!folderPath || !fsSync.existsSync(folderPath)) {
    throw new Error('Dossier introuvable.');
  }

  const width = Math.max(100, Math.min(8000, Number(maxWidth) || 1600));
  const q = Math.max(1, Math.min(100, Number(quality) || 82));

  let files;
  try {
    files = await listImageFiles(folderPath);
  } catch (err) {
    throw new Error(`Impossible de lire le dossier : ${err.message}`);
  }

  if (files.length === 0) {
    return {
      success: true,
      processed: 0,
      errors: [],
      totals: { originalBytes: 0, optimizedBytes: 0 },
    };
  }

  let outDir;
  try {
    outDir = await ensureOutputDir(folderPath);
  } catch (err) {
    throw new Error(`Impossible de créer le dossier « ${OUTPUT_DIR} » : ${err.message}`);
  }

  const total = files.length;
  let processed = 0;
  let attempted = 0;
  let totalOriginal = 0;
  let totalOptimized = 0;
  const errors = [];
  const results = [];

  const sendProgress = (filename, extra = {}) => {
    event.sender.send('optimize-progress', {
      current: attempted,
      total,
      percent: Math.round((attempted / total) * 100),
      filename,
      ...extra,
    });
  };

  for (const filename of files) {
    const inputPath = path.join(folderPath, filename);
    const baseName = path.basename(filename, path.extname(filename));
    const outputPath = path.join(outDir, `${baseName}.webp`);

    try {
      const sizes = await optimizeOne(inputPath, outputPath, width, q);
      totalOriginal += sizes.originalBytes;
      totalOptimized += sizes.optimizedBytes;
      processed += 1;
      attempted += 1;

      const item = {
        filename,
        outputName: `${baseName}.webp`,
        originalBytes: sizes.originalBytes,
        optimizedBytes: sizes.optimizedBytes,
        originalFormatted: formatBytes(sizes.originalBytes),
        optimizedFormatted: formatBytes(sizes.optimizedBytes),
        savedPercent:
          sizes.originalBytes > 0
            ? Math.round((1 - sizes.optimizedBytes / sizes.originalBytes) * 100)
            : 0,
      };
      results.push(item);
      sendProgress(filename, item);
    } catch (err) {
      attempted += 1;
      errors.push({ filename, message: err.message });
      sendProgress(filename, { error: err.message });
    }
  }

  return {
    success: errors.length === 0,
    processed,
    total,
    errors,
    results,
    outputDir: outDir,
    totals: {
      originalBytes: totalOriginal,
      optimizedBytes: totalOptimized,
      originalFormatted: formatBytes(totalOriginal),
      optimizedFormatted: formatBytes(totalOptimized),
      savedPercent:
        totalOriginal > 0
          ? Math.round((1 - totalOptimized / totalOriginal) * 100)
          : 0,
    },
  };
});
