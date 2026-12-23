# Patagonie en truck camper — carnet de voyage web

Site statique (HTML + CSS + JavaScript, sans build) qui raconte le roadbook **« Patagonie en truck camper »** :
19 jours, du 24 décembre 2026 au 11 janvier 2027, de Santiago à Punta Arenas, ~4 710 km, Chili et Argentine.

Source unique de vérité : le roadbook de **Martin Pomerleau** (courriel « version finale », 21 décembre 2026).
Aucune donnée du roadbook n'a été remplacée ni inventée : les bonus optionnels et les options « si souhaité » sont marqués comme tels (losange pointillé, mention « Bonus optionnel » / « Option »).

## Lancer le site en local

Le site n'a aucune étape de build. Il suffit de servir le dossier avec n'importe quel serveur statique :

```bash
# Python 3 (déjà installé sur macOS / Linux)
python3 -m http.server 3000
# puis ouvrir http://localhost:3000

# ou avec Node.js
npx serve .
```

Ouvrir `index.html` par double-clic fonctionne aussi (protocole `file://`), mais un serveur local est préférable pour la carte et la mise en cache.

## Ce que contient le site

| Section | Contenu |
| --- | --- |
| **Accueil** | Photo d'ouverture (Fitz Roy au crépuscule), titre, dates, chiffres clés, accès direct à la carte et à l'itinéraire. |
| **Introduction** | Trois cartes d'étape (photos, dates, résumé) et chiffres du voyage calculés depuis les données. |
| **Itinéraire** | Les 3 étapes et les 19 jours dans l'ordre : date, destination, texte, photo, activités, bivouac, bonus/options/alertes, distance et temps vers l'étape suivante, puces de lieux cliquables. |
| **Carte interactive** | Leaflet + OpenStreetMap (fond « Relief » OpenTopoMap en option). 63 marqueurs répartis en 10 catégories + losange pour les bonus/options, légende cliquable (filtre par catégorie), tracé indicatif routier / traversiers / randonnées, pastilles J1–J19. Fiche détaillée au clic : panneau latéral sur ordinateur, plein écran sur mobile. |
| **Galerie** | Mosaïque de 18 photos réelles, visionneuse plein écran (clavier ← → Échap), légendes et crédits. |
| **Pratique** | Réservations, checklist pré-départ cochable (mémorisée dans le navigateur), bonus optionnels et options séparés du programme, contacts et urgences cliquables, sources et crédits complets. |
| **Pied de page** | Rappel du voyage, licences et attributions. |

### Synchronisation carte ↔ itinéraire

- Pastille **J1…J19** (ou « Tout le voyage ») → la carte zoome sur les lieux du jour, les autres marqueurs et tronçons s'estompent, le jour correspondant est encadré dans l'itinéraire.
- **Marqueur** → la fiche s'ouvre, la carte se centre sur le lieu (décalée pour laisser la place au panneau sur ordinateur), la pastille du jour et le jour dans l'itinéraire sont mis en évidence.
- **Puce de lieu** dans un jour, ou bouton « Voir sur la carte » d'un bonus → la page va à la carte, le jour est sélectionné et la fiche s'ouvre.
- Boutons dans la fiche : **« Recentrer sur le lieu »** et **« Aller au jour dans l'itinéraire »**.
- Le jour en cours de lecture dans l'itinéraire est signalé par un liseré sur sa pastille (sans changer la sélection).

## Arborescence

```
patagonie-travel-guide/            (= dossier de ce projet)
├── index.html                     page unique (structure sémantique, SEO de base)
├── .nojekyll                      pour GitHub Pages (sert les fichiers tels quels)
├── README.md                      ce fichier
├── css/
│   └── styles.css                 feuille de style (variables, typographie, responsive, mouvement réduit)
├── js/
│   └── app.js                     rendu de l'itinéraire, de la carte, des fiches, de la galerie, de la pratique
├── data/                          ← DONNÉES DU VOYAGE, à modifier pour mettre à jour le site
│   ├── jours.js                   3 étapes + 19 jours (textes, activités, bivouacs, distances, lieux)
│   ├── lieux.js                   63 lieux (coordonnées, catégories, jours, textes, wiki, photo + crédit)
│   ├── trace.js                   tracé indicatif de l'itinéraire (tronçons route / bateau / marche)
│   ├── pratique.js                réservations, checklist, bonus, options, contacts
│   └── galerie.js                 sélection de photos de la galerie + photo d'ouverture
├── assets/
│   ├── img/                       126 images WebP (fiches en 1600 px et 800 px + photo d'ouverture)
│   └── fonts/                     Fraunces et Inter (sous-ensemble latin, woff2, auto-hébergées)
├── vendor/
│   └── leaflet/                   Leaflet 1.9.4 (JS, CSS, images) — aucune dépendance CDN
├── captures/                      captures d'écran de contrôle (ordinateur 1440 px et mobile 390 px)
└── tools/                         scripts de construction des données (facultatifs, Python 3)
    ├── build_content.py           Wikipédia + Wikidata + photos Commons → data/lieux.js
    ├── build_trace.py             OSRM → data/trace.js
    └── lieux_src_1.json, _2.json, _3.json   source éditoriale des lieux (un fichier par étape)
```

Poids total : ~27 Mo, dont ~19 Mo d'images (chargées en différé, `srcset` 800/1600 px).

## Mettre à jour le voyage

### Modification simple (sans outil)

Tout le contenu du voyage est dans `data/*.js`, sous forme d'objets JavaScript commentés :

- **Changer un texte, une date, une activité, un bivouac** → `data/jours.js` (`window.JOURS`).
- **Changer une réservation, un contact, un bonus** → `data/pratique.js` (`window.PRATIQUE`).
- **Corriger un lieu, son résumé, ses particularités, ses jours, sa catégorie** → `data/lieux.js` (`window.LIEUX`).
  - `cat` : la première catégorie donne la couleur et le pictogramme du marqueur (liste dans `js/app.js`, objet `CATS`).
  - `jours` : numéros de jours (1 à 19) où le lieu apparaît dans l'itinéraire.
  - `bonus: true` ou `option: true` : affiche le losange pointillé et la mention correspondante.
  - `coordSrc` : signale une coordonnée absente du roadbook (OpenStreetMap, Wikidata ou Wikipédia).
- **Changer la sélection de la galerie** → `data/galerie.js` (liste d'identifiants de lieux).
- **Changer un lieu de jour** : mettre à jour `jours[].lieux` dans `data/jours.js` **et** `jours` du lieu dans `data/lieux.js`.

Après modification, recharger la page (Ctrl+F5 pour vider le cache).

### Régénérer les fiches enrichies (Wikipédia, Wikidata, photos)

```bash
python3 -m venv /tmp/venv && /tmp/venv/bin/pip install pillow requests
/tmp/venv/bin/python tools/build_content.py            # tout régénérer (réseau requis)
/tmp/venv/bin/python tools/build_content.py laguna-azul  # un seul lieu
/tmp/venv/bin/python tools/build_content.py --refresh laguna-azul  # forcer le retéléchargement photo/API
```

Le script :

1. charge `tools/lieux_src_*.json` (textes éditoriaux, catégories, coordonnées du roadbook et candidats d'articles) ;
2. interroge l'API Wikipédia (francophone d'abord, hispanophone sinon) et **vérifie la distance** entre les coordonnées de l'article et celles du lieu (seuil par défaut 12 km) ; un article sans coordonnées n'est accepté que s'il est désigné explicitement ;
3. récupère l'identifiant Wikidata (QID) et ses coordonnées, puis une photo réelle sur Wikimedia Commons (fichier imposé, image P18 de Wikidata, ou photo géolocalisée près du lieu) ;
4. télécharge la photo, la convertit en WebP (1600 px qualité 74 et 800 px qualité 70) et enregistre auteur, licence, page source ;
5. écrit `data/lieux.js`.

```bash
/tmp/venv/bin/python tools/build_trace.py   # recalcule data/trace.js via OSRM (réseau requis)
```

Le site n'appelle **aucun service externe** pour les textes ou les photos : tout est figé dans le dépôt.

## Sources, licences et crédits

- **Roadbook** : « Patagonie en truck camper », Martin Pomerleau, 21 décembre 2026 (dates, étapes, distances, horaires, prix, coordonnées, bivouacs, réservations, contacts).
- **Wikipédia** (API `fr.wikipedia.org` et `es.wikipedia.org`) : 33 lieux associés à un article (24 francophones, 9 hispanophones). Extraits sous licence **CC BY-SA 4.0** ; chaque fiche affiche l'extrait, un lien vers l'article et l'attribution. La liste complète est dans « Pratique → Sources & crédits ».
- **Wikidata** : identification des entités (QID) et coordonnées de 4 lieux (Cerro Ferrier, Cascada Río Paine, Phare San Isidro, El Bolsón).
- **Wikimedia Commons** : 62 photos de fiches + la photo d'ouverture (63 crédits), sous licences libres (CC BY, CC BY-SA, domaine public…). Auteur, licence et page du fichier sont enregistrés dans `data/lieux.js` (`credit`) et affichés dans chaque fiche, dans la galerie et dans « Pratique → Sources & crédits ». Aucune image générée par IA.
- **OpenStreetMap** (© OpenStreetMap contributors, ODbL) : coordonnées de 11 belvédères, sentiers ou bonus absents du roadbook, et fond de carte principal. **OpenTopoMap** (CC-BY-SA) : fond « Relief » optionnel.
- **OSRM** (serveur de démonstration du projet OSRM) : calcul unique des tracés routiers indicatifs entre les points réels du roadbook, figés dans `data/trace.js`.
- **Leaflet 1.9.4** (BSD-2-Clause), vendorisé dans `vendor/leaflet/`.
- **Polices** : Fraunces (Undercase Type, SIL OFL 1.1) et Inter (Rasmus Andersson, SIL OFL 1.1), sous-ensembles latins auto-hébergés.

Les textes éditoriaux des fiches (résumés, particularités) reformulent les informations du roadbook ; les faits généraux viennent des articles Wikipédia liés.

## Ce qui a été vérifié (et ce qui ne l'a pas été)

Vérifié dans un navigateur automatisé (Chromium) sur le serveur statique local, en **1440 px** et en **390 px** :

- aucune erreur JavaScript ni erreur console ;
- 63 marqueurs et 26 tronçons de tracé rendus, tuiles OpenStreetMap et OpenTopoMap chargées ;
- fiches : ouverture au clic d'un marqueur, contenu (coordonnées, région, pays, jours, particularités, bloc Wikipédia, crédits), boutons « Recentrer sur le lieu » et « Aller au jour dans l'itinéraire » ;
- synchronisation dans les deux sens : pastille J1–J19 → carte + itinéraire ; marqueur → jour encadré + pastille ; puce de lieu de l'itinéraire ou bouton d'un bonus → carte + fiche ; retour à la carte à la fermeture ;
- galerie : ouverture, navigation clavier (← → Échap), crédits ;
- checklist : cases cochées et conservées dans `localStorage` ;
- 82 images chargées, 0 cassée ; aucune image générée par IA ;
- absence de débordement horizontal sur mobile (390 px).

Contrôle visuel : captures dans [`captures/`](captures/) (accueil, introduction, étapes, jour 4, carte, fiche, galerie, pratique, bonus ; mobile : accueil, jour 12, carte, carte jour 15, fiche, retour carte, timeline, galerie, visionneuse, menu).

Non vérifié : rendu sur un vrai téléphone Android et sur Safari/iOS ; comportement hors ligne complet ; performances réseau réelles sur mobile.

## Limites connues et reste à faire

- **Tapi Aike** (simple point de passage sur la RN40) n'a pas de photo libre pertinente sur Commons : sa fiche s'affiche sans photo.
- **Coordonnées hors roadbook** : 18 lieux (bonus, belvédères, sentiers, Paine Grande, refuge, parc Torres del Paine) n'ont pas de coordonnées dans le roadbook ; elles proviennent d'OpenStreetMap, de Wikidata ou de l'article Wikipédia et sont signalées dans chaque fiche (« Coordonnées absentes du roadbook… »). Le bivouac de la Y-150 est placé à la Portería Laguna Amarga, à titre indicatif.
- **Articles Wikipédia** : 33 lieux seulement ont un article vérifié (souvent francophone, sinon hispanophone) ; les autres fiches affichent « Aucun article vérifié correspondant à ce lieu ». Aucun article n'a été attribué sans contrôle de coordonnées.
- **Tracé** : itinéraire routier indicatif calculé par OSRM à partir des points réels ; les traversiers, la croisière et les randonnées sont des lignes droites en pointillés. Les détours bonus ne sont pas tracés sur la carte.
- **Fond de carte** : OpenStreetMap standard (adouci par CSS). Le fond « Relief » (OpenTopoMap) est plus lent et plus contrasté.
- Les **coordonnées GPS des bivouacs** sont celles du roadbook ; certaines peuvent être approximatives sur le terrain (le site ne les a pas re-vérifiées sur place).
- Pas de version hors ligne (service worker) ni de version imprimable dédiée.
- Pas de favicon bitmap ni d'images `og:` dédiées pour les réseaux sociaux (favicon SVG inline, `og:image` = photo d'ouverture).

## Publier sur GitHub Pages (quand Julien aura dit oui)

Rien n'est publié à ce stade. Marche à suivre :

1. Créer un dépôt **public** sur GitHub, par exemple `patagonie-travel-guide`.
2. Dans le dossier du projet :

   ```bash
   git init                       # si ce n'est pas déjà un dépôt
   git add .
   git commit -m "Site Patagonie en truck camper"
   git branch -M main
   git remote add origin https://github.com/<compte>/patagonie-travel-guide.git
   git push -u origin main
   ```

3. Sur GitHub : **Settings → Pages** → *Build and deployment* : Source **Deploy from a branch**, Branch **main**, dossier **/(root)** → Save.
4. Attendre 1 à 2 minutes : le site est en ligne à `https://<compte>.github.io/patagonie-travel-guide/`.
5. Toutes les URL sont relatives (`assets/…`, `data/…`, `vendor/…`) : le site fonctionne dans un sous-dossier comme à la racine.
6. Pour une mise à jour : modifier `data/*.js`, committer, pousser ; GitHub Pages republie automatiquement.
