const folderPathInput = document.getElementById('folderPath');
const fileCountEl = document.getElementById('fileCount');
const maxWidthInput = document.getElementById('maxWidth');
const qualityInput = document.getElementById('quality');
const btnSelectFolder = document.getElementById('btnSelectFolder');
const btnOptimize = document.getElementById('btnOptimize');
const progressSection = document.getElementById('progressSection');
const progressLabel = document.getElementById('progressLabel');
const progressPercent = document.getElementById('progressPercent');
const progressFill = document.getElementById('progressFill');
const currentFileEl = document.getElementById('currentFile');
const summarySection = document.getElementById('summarySection');
const totalBefore = document.getElementById('totalBefore');
const totalAfter = document.getElementById('totalAfter');
const totalSaved = document.getElementById('totalSaved');
const outputPathEl = document.getElementById('outputPath');
const resultsList = document.getElementById('resultsList');
const errorsBox = document.getElementById('errorsBox');
const statusMessage = document.getElementById('statusMessage');

let selectedFolder = null;
let unsubscribeProgress = null;

const ELECTRON_REQUIRED_MSG =
  'Lancez l\'application avec « npm start » dans le dossier optimise-img (fenêtre Electron). ' +
  'N\'ouvrez pas index.html dans Chrome, Edge ou l\'aperçu Live Server du navigateur.';

function getApi() {
  if (!window.optimiseImg || typeof window.optimiseImg.selectFolder !== 'function') {
    throw new Error(ELECTRON_REQUIRED_MSG);
  }
  return window.optimiseImg;
}

function showStatus(text, type = 'error') {
  statusMessage.textContent = text;
  statusMessage.className = `status-message ${type}`;
  statusMessage.classList.remove('hidden');
}

function hideStatus() {
  statusMessage.classList.add('hidden');
}

function setBusy(busy) {
  btnSelectFolder.disabled = busy;
  btnOptimize.disabled = busy || !selectedFolder;
  maxWidthInput.disabled = busy;
  qualityInput.disabled = busy;
}

function resetSummary() {
  summarySection.classList.add('hidden');
  resultsList.innerHTML = '';
  errorsBox.classList.add('hidden');
  errorsBox.innerHTML = '';
}

async function selectFolder() {
  hideStatus();
  resetSummary();

  try {
    const result = await getApi().selectFolder();

    if (result.canceled) return;

    if (result.error) {
      showStatus(result.error);
      return;
    }

    selectedFolder = result.folderPath;
    folderPathInput.value = selectedFolder;
    btnOptimize.disabled = result.fileCount === 0;

    if (result.fileCount === 0) {
      fileCountEl.textContent = 'Aucune image .jpg, .jpeg ou .png trouvée dans ce dossier.';
      showStatus('Ce dossier ne contient pas d\'images prises en charge.', 'error');
    } else {
      const label =
        result.fileCount === 1
          ? '1 image trouvée'
          : `${result.fileCount} images trouvées`;
      fileCountEl.textContent = label;
    }
  } catch (err) {
    showStatus(`Erreur lors de la sélection : ${err.message}`);
  }
}

function updateProgress(data) {
  progressSection.classList.remove('hidden');
  const pct = data.percent ?? 0;
  progressFill.style.width = `${pct}%`;
  progressPercent.textContent = `${pct} %`;
  progressLabel.textContent =
    data.total > 0 ? `Traitement (${data.current}/${data.total})` : 'Traitement…';

  if (data.filename) {
    if (data.error) {
      currentFileEl.textContent = `Échec : ${data.filename} — ${data.error}`;
    } else {
      currentFileEl.textContent = data.filename;
    }
  }
}

function renderSummary(result) {
  summarySection.classList.remove('hidden');
  totalBefore.textContent = result.totals.originalFormatted;
  totalAfter.textContent = result.totals.optimizedFormatted;
  totalSaved.textContent =
    result.processed > 0
      ? `${result.totals.savedPercent} % (${result.totals.originalFormatted} → ${result.totals.optimizedFormatted})`
      : '—';

  outputPathEl.textContent =
    result.processed > 0
      ? `Fichiers enregistrés dans : ${result.outputDir}`
      : '';

  resultsList.innerHTML = '';
  for (const item of result.results || []) {
    const li = document.createElement('li');
    li.innerHTML = `
      <span class="name" title="${item.filename}">${item.filename}</span>
      <span class="sizes">${item.originalFormatted} → ${item.optimizedFormatted} (−${item.savedPercent} %)</span>
    `;
    resultsList.appendChild(li);
  }

  if (result.errors && result.errors.length > 0) {
    errorsBox.classList.remove('hidden');
    errorsBox.innerHTML = `
      <strong>${result.errors.length} erreur(s)</strong>
      <ul>${result.errors.map((e) => `<li>${e.filename} : ${e.message}</li>`).join('')}</ul>
    `;
  }
}

async function runOptimize() {
  if (!selectedFolder) return;

  hideStatus();
  resetSummary();
  setBusy(true);
  progressSection.classList.remove('hidden');
  progressFill.style.width = '0%';
  progressPercent.textContent = '0 %';
  progressLabel.textContent = 'Démarrage…';
  currentFileEl.textContent = '';

  if (unsubscribeProgress) {
    unsubscribeProgress();
  }
  unsubscribeProgress = getApi().onProgress(updateProgress);

  try {
    const maxWidth = parseInt(maxWidthInput.value, 10);
    const quality = parseInt(qualityInput.value, 10);

    if (Number.isNaN(maxWidth) || maxWidth < 100 || maxWidth > 8000) {
      showStatus('La largeur maximale doit être entre 100 et 8000 px.');
      return;
    }
    if (Number.isNaN(quality) || quality < 1 || quality > 100) {
      showStatus('La qualité doit être entre 1 et 100.');
      return;
    }

    const result = await getApi().optimizeImages({
      folderPath: selectedFolder,
      maxWidth,
      quality,
    });

    progressFill.style.width = '100%';
    progressPercent.textContent = '100 %';
    progressLabel.textContent = 'Terminé';

    renderSummary(result);

    if (result.processed === 0 && result.total === 0) {
      showStatus('Aucune image à traiter.', 'error');
    } else if (result.errors.length > 0) {
      showStatus(
        `${result.processed} image(s) optimisée(s), ${result.errors.length} erreur(s).`,
        'error'
      );
    } else {
      showStatus(
        `${result.processed} image(s) optimisée(s) avec succès.`,
        'success'
      );
    }
  } catch (err) {
    showStatus(`Erreur : ${err.message}`);
  } finally {
    if (unsubscribeProgress) {
      unsubscribeProgress();
      unsubscribeProgress = null;
    }
    setBusy(false);
    btnOptimize.disabled = !selectedFolder;
  }
}

function init() {
  try {
    getApi();
  } catch (err) {
    showStatus(err.message, 'error');
    btnSelectFolder.disabled = true;
    btnOptimize.disabled = true;
  }
}

btnSelectFolder.addEventListener('click', selectFolder);
btnOptimize.addEventListener('click', runOptimize);

init();
