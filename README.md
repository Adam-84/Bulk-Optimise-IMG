# Optimise Img

Application desktop pour optimiser en masse des images produits e-commerce : conversion WebP, redimensionnement proportionnel, compression et suppression des métadonnées.

Les fichiers originaux (.jpg, .jpeg, .png) ne sont **jamais** modifiés. Les versions optimisées sont enregistrées dans un sous-dossier `optimized/`.

## Prérequis

- [Node.js](https://nodejs.org/) 18 ou plus récent (recommandé : LTS)
- Windows, macOS ou Linux

### Node.js n’est pas installé ? (erreur « npm n’est pas reconnu »)

1. Téléchargez et installez la version **LTS** sur [nodejs.org](https://nodejs.org/), **ou** exécutez dans PowerShell :
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
2. **Fermez puis rouvrez** le terminal (ou Cursor) pour que `npm` soit reconnu.
3. Vérifiez :
   ```powershell
   node --version
   npm --version
   ```

## Installation

Ouvrez un terminal dans le dossier du projet :

```bash
cd optimise-img
npm install
```

Sous Windows :

- Double-cliquez sur **`start.bat`**, ou
- Exécutez **`install-deps.ps1`** puis **`npm start`** dans PowerShell.

Si `npm` n’est pas reconnu après l’installation de Node.js, **fermez et rouvrez** le terminal.

## Lancement

**Important :** n’ouvrez pas `index.html` dans un navigateur (Chrome, Edge, Live Server, etc.). L’application doit tourner dans **Electron**.

```bash
npm start
```

Sous Windows, vous pouvez aussi double-cliquer sur `start.bat` (installe `npm install` puis lance l’app).

## Générer un `.exe` (Windows)

```bash
npm run build
```

Le fichier d'installation `.exe` est généré dans le dossier `dist/` (type NSIS).

## Utilisation

1. Cliquez sur **Parcourir…** et sélectionnez le dossier contenant vos images.
2. Ajustez si besoin :
   - **Largeur max.** : largeur maximale en pixels (défaut : 1600). La hauteur est calculée automatiquement pour conserver les proportions. Les images plus petites ne sont pas agrandies.
   - **Qualité WebP** : de 1 à 100 (défaut : 82).
3. Cliquez sur **Optimiser les images**.
4. Suivez la barre de progression et le détail fichier par fichier (poids avant / après).
5. Récupérez les fichiers dans `votre-dossier/optimized/` au format `.webp`.

### Exemple de structure

```
mes-produits/
├── photo1.jpg
├── photo2.png
└── optimized/
    ├── photo1.webp
    └── photo2.webp
```

## Comportement technique

| Fonctionnalité | Détail |
|----------------|--------|
| Formats lus | `.jpg`, `.jpeg`, `.png` |
| Format de sortie | `.webp` |
| Métadonnées | Supprimées à l’export (EXIF, etc.) |
| Orientation | Correction automatique selon EXIF avant conversion |
| Originaux | Jamais écrasés ni déplacés |

## Dépannage

- **« Aucune image trouvée »** : vérifiez que les fichiers sont bien en `.jpg`, `.jpeg` ou `.png` à la racine du dossier sélectionné (pas dans des sous-dossiers).
- **Erreur Sharp / module natif** : relancez `npm install` dans le dossier du projet.
- **Dossier optimized inaccessible** : vérifiez les droits d’écriture sur le dossier source.

## Licence

MIT
