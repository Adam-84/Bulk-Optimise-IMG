# Optimise Img

Application simple pour optimiser rapidement des images produits e-commerce en `.webp` avec compression automatique.

Les images originales ne sont jamais modifiées.


# Installation

## Étape 1 — Télécharger l’application

Téléchargez puis extrayez le dossier de l’application sur votre ordinateur.


## Étape 2 — Lancer l’application

Double-cliquez simplement sur "Optimise Img.exe"


Aucune installation de Node.js ou commande n’est nécessaire.


# Utilisation

## Étape 1 — Sélectionner un dossier

Cliquez sur **Parcourir…** puis choisissez le dossier contenant vos images, si vous ne voyez aucun fichier, c'est normal car il faut sélectionner le dossier et non l'image.

Formats compatibles : JPG, JPEG, PNG


## Étape 2 — Régler les paramètres (optionnel)

Vous pouvez modifier :

* **Largeur max.** → taille maximale des images
* **Qualité WebP** → niveau de compression

Les proportions sont automatiquement conservées.


## Étape 3 — Optimiser les images

Cliquez sur "Optimiser les images"


L’application convertit automatiquement les images en `.webp`.


## Étape 4 — Récupérer les images optimisées

Les fichiers optimisés sont enregistrés automatiquement dans un dossier :

```bash
optimized/
```

Exemple :

```bash
Mes Images/
├── image1.jpg
├── image2.png
└── optimized/
    ├── image1.webp
    └── image2.webp
```


# Fonctionnalités

* Conversion automatique en `.webp`
* Compression optimisée
* Redimensionnement automatique
* Suppression des métadonnées EXIF
* Conservation des proportions
* Les fichiers originaux restent intacts


# Dépannage

## “Aucune image trouvée”

Vérifiez que vos images sont bien en :

```bash
.jpg
.jpeg
.png
```


## L’application ne se lance pas

Essayez de lancer l’application en tant qu’administrateur.
