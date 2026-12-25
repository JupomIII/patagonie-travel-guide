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

Le site est découpé en **cinq vues séparées**, chacune avec sa propre adresse (`#/…`) : on en ouvre une à la fois, sans défilement interminable.

| Vue | Adresse | Contenu |
| --- | --- | --- |
| **Accueil** | `#/accueil` | Photo d'ouverture (Fitz Roy au crépuscule), titre, dates, chiffres clés, texte « Le voyage » (tout le texte d'introduction et le détail du voyage sont repliés dans « Le voyage en détail »), et 3 cartes d'étape. Chaque carte d'étape est le seul lien vers l'Itinéraire : elle ouvre le premier jour de l'étape. Pied de page (rappels, licences, attributions). |
| **Itinéraire** | `#/jour/1` … `#/jour/19` | **Un seul jour à la fois** : titre, une seule petite ligne « Étape » repliable (nom, dates, résumé), photo principale avec sa légende, puis **deux photos en plus** en petite rangée (chacune créditée), texte, les lieux du jour (un clic ouvre la fiche sur la carte), puis les blocs toujours lisibles : au programme, douane, bonus optionnel, option, nuit · bivouac, « Ensuite », et **deux flèches en bas** (jour précédent / jour suivant ; absentes à J1 et J19). Deux façons de changer de jour : le bouton collant en haut, qui affiche le jour lu (**Jour 12 · 4 janv. · Étape III**) et ouvre le sélecteur des 19 jours (groupés par étape, tous visibles d'un coup), et les flèches du bas. |
| **Carte** | `#/carte`, `#/carte/<lieu>` | Leaflet + OpenStreetMap. 63 marqueurs répartis en 10 catégories + losange pour les bonus/options, légende de lecture (couleur et pictogramme de chaque catégorie, repliable sur téléphone, sans filtre), tracé indicatif routier / traversiers / randonnées, pastilles J1–J19 et « Tout le voyage » (qui recentre la carte). Fiche détaillée au clic : panneau latéral sur ordinateur, plein écran sur mobile. `#/carte/<lieu>` ouvre directement la fiche d'un lieu. |
| **Galerie** | `#/galerie` | 36 photos réelles en mosaïque (3 colonnes sur téléphone), visionneuse plein écran (clavier ← → Échap, glisser), légendes et crédits. |
| **Pratique** | `#/pratique/reservations`, `/checklist`, `/bonus`, `/contacts`, `/credits` | Cinq onglets, une section courte à la fois (1 à 2 écrans), sans double titre : réservations, checklist cochable (mémorisée dans le navigateur), bonus optionnels et options séparés du programme, contacts et urgences cliquables, sources et crédits complets. |

### Navigation

- **Barre supérieure, toujours visible** : le nom du site (retour à l'accueil), puis **Itinéraire**, **Carte**, **Galerie**, **Pratique** (sur téléphone : **Carte**, puis **Menu** avec Itinéraire, Galerie, Pratique).
- **Un geste vers la carte** depuis n'importe quelle vue : le bouton **Carte** de la barre (téléphone) ou le lien Carte (ordinateur).
- **Accueil** : un seul bouton, « Lire l'itinéraire » (jour 1) ; les cartes d'étape ouvrent le premier jour de l'étape. La carte reste à un geste, par le bouton **Carte** de la barre.
- **Itinéraire** : deux façons de changer de jour, et rien d'autre dans le contenu : le bouton collant du jour (numéro, date, étape) ouvre le sélecteur des 19 jours, groupés par les 3 étapes ; en bas de chaque jour, une flèche **Jour précédent** et une flèche **Jour suivant** (J1 n'a pas de flèche précédente, J19 n'a pas de flèche suivante). Chaque jour a son adresse (`#/jour/12`).
- **Carte** : la bande **Tout le voyage / J1…J19** choisit le jour ; un marqueur ouvre sa fiche (`#/carte/<lieu>`).
- **Fiche** : la croix ou Échap referme et rend la carte ; aucun lien vers un jour (plus de puce « Dans l'itinéraire ») ; photos en plus du lieu sous le résumé ; « Particularités » et « Wikipédia » sont repliables.
- **Retour du téléphone** : chaque navigation crée une entrée d'historique (vues, jours, fiches, menu, sélecteur de jour) ; le bouton retour referme la fiche, le menu ou le sélecteur, ou revient à la vue précédente.
- **Anciennes ancres** : `#accueil`, `#carte`, `#itineraire`, `#galerie`, `#pratique`, `#jour-12`, `#etape-2`, `#checklist`, `#/pratique/bonus`… restent valables pour les liens déjà partagés.

### Synchronisation carte ↔ itinéraire

- Pastille **J1…J19** (ou « Tout le voyage ») → la carte zoome sur les lieux du jour, les autres marqueurs et tronçons s'estompent ; le bouton des jours de l'Itinéraire indique le jour lu.
- **Marqueur** → la fiche s'ouvre, la carte se centre sur le lieu (décalée pour laisser la place au panneau sur ordinateur), la pastille du jour est mise en évidence.
- **Puce de lieu** dans un jour, ou lien « Voir sur la carte » d'un bonus ou d'une option → la vue Carte s'ouvre, le jour est sélectionné et la fiche s'ouvre (le retour ramène au jour ou à l'onglet Pratique).
- Le jour lu dans l'Itinéraire est présélectionné sur la carte.

## Arborescence

```
patagonie-travel-guide/            (= dossier de ce projet)
├── index.html                     coquille des 5 vues (structure sémantique, SEO de base)
├── .nojekyll                      pour GitHub Pages (sert les fichiers tels quels)
├── README.md                      ce fichier
├── css/
│   └── styles.css                 feuille de style (variables, typographie, responsive, mouvement réduit)
├── js/
│   └── app.js                     routeur des vues (#/…), rendu du jour, de la carte, des fiches, de la galerie, de la pratique
├── data/                          ← DONNÉES DU VOYAGE, à modifier pour mettre à jour le site
│   ├── jours.js                   3 étapes + 19 jours (textes, activités, bivouacs, distances, lieux)
│   ├── lieux.js                   63 lieux (coordonnées, catégories, jours, textes, wiki, photo + crédit)
│   ├── trace.js                   tracé indicatif de l'itinéraire (tronçons route / bateau / marche)
│   ├── pratique.js                réservations, checklist, bonus, options, contacts
│   ├── photos.js                  photos en plus (Wikimedia Commons) : par lieu et par jour, avec crédits
│   └── galerie.js                 sélection de photos de la galerie (id ou id#k) + photo d'ouverture
├── assets/
│   ├── img/                       266 images WebP (fiches, photos en plus et ouverture, en 1600 px et 800 px)
│   └── fonts/                     Fraunces et Inter (sous-ensemble latin, woff2, auto-hébergées)
├── vendor/
│   └── leaflet/                   Leaflet 1.9.4 (JS, CSS, images) — aucune dépendance CDN
├── captures/                      captures d'écran de contrôle (ordinateur 1440 px, mobile 390 px ; avant/ et apres/, nav-avant/ et nav-apres/, segment-avant/ et segment-apres/, peaufinage-avant/ et peaufinage-apres/, jours-selecteur-avant/ et jours-selecteur-apres/, jours-photos-avant/ et jours-photos-apres/)
└── tools/                         scripts de construction des données (facultatifs, Python 3)
    ├── build_content.py           Wikipédia + Wikidata + photos Commons → data/lieux.js
    ├── build_photos.py            photos en plus (Commons) → assets/img/, data/photos.js, data/galerie.js
    ├── photos_denylist.txt        fichiers Commons écartés à la main (non pertinents)
    ├── build_trace.py             OSRM → data/trace.js
    └── lieux_src_1.json, _2.json, _3.json   source éditoriale des lieux (un fichier par étape)
```

Poids total : ~36 Mo, dont ~35 Mo d'images (266 fichiers WebP, chargées en différé, `srcset` 800/1600 px). Une page de jour charge la photo principale et ses deux photos en plus (environ 0,5 à 0,9 Mo sur téléphone).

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
- **Changer la sélection de la galerie** → `data/galerie.js` (identifiants de lieux : `"id"` = photo principale, `"id#k"` = k-ième photo en plus dans `data/photos.js`).
- **Changer les photos en plus** → `data/photos.js` (`window.PHOTOS.lieux` par identifiant de lieu, `window.PHOTOS.jours` par numéro de jour ; chaque photo porte `fichier`, `fichierS`, `legende` et `credit`).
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

### Ajouter des photos en plus (lieux, jours, galerie)

```bash
/tmp/venv/bin/python tools/build_photos.py              # tous les lieux (réseau requis)
/tmp/venv/bin/python tools/build_photos.py laguna-azul  # un seul lieu
```

Le script cherche sur Wikimedia Commons des photos géolocalisées autour de chaque lieu (puis par recherche texte), écarte les images non pertinentes (liste `tools/photos_denylist.txt` + filtres : satellites, logos, cartes, fichiers déjà utilisés…), garde auteur, licence et page du fichier, télécharge et convertit en WebP (1600 px qualité 74 et 800 px qualité 70 ; les fichiers `-2` / `-3` ajoutés ont ensuite été réencodés à qualité 62 / 56 pour limiter le poids). Il écrit `data/photos.js` (1 photo en plus par lieu, 2 pour les lieux qui reviennent sur plusieurs jours ; 2 photos en plus par jour, prises parmi les photos des lieux du jour) et complète la galerie à 36 photos.

```bash
/tmp/venv/bin/python tools/build_trace.py   # recalcule data/trace.js via OSRM (réseau requis)
```

Le site n'appelle **aucun service externe** pour les textes ou les photos : tout est figé dans le dépôt.

## Sources, licences et crédits

- **Roadbook** : « Patagonie en truck camper », Martin Pomerleau, 21 décembre 2026 (dates, étapes, distances, horaires, prix, coordonnées, bivouacs, réservations, contacts).
- **Wikipédia** (API `fr.wikipedia.org` et `es.wikipedia.org`) : 33 lieux associés à un article (24 francophones, 9 hispanophones). Extraits sous licence **CC BY-SA 4.0** ; chaque fiche affiche l'extrait, un lien vers l'article et l'attribution. La liste complète est dans « Pratique → Sources & crédits ».
- **Wikidata** : identification des entités (QID) et coordonnées de 4 lieux (Cerro Ferrier, Cascada Río Paine, Phare San Isidro, El Bolsón).
- **Wikimedia Commons** : 62 photos de fiches + 70 photos en plus dans les fiches lieu + la photo d'ouverture, soit 132 crédits photo (61 photos principales distinctes, une étant commune à deux lieux), sous licences libres (CC BY, CC BY-SA, domaine public…). Auteur, licence et page du fichier sont enregistrés dans `data/lieux.js` (`credit`), `data/photos.js` et `data/galerie.js` ; ils sont affichés sous chaque photo (jour, fiche, galerie) et dans « Pratique → Sources & crédits ». Aucune image générée par IA.
- **OpenStreetMap** (© OpenStreetMap contributors, ODbL) : coordonnées de 11 belvédères, sentiers ou bonus absents du roadbook, et fond de carte.
- **OSRM** (serveur de démonstration du projet OSRM) : calcul unique des tracés routiers indicatifs entre les points réels du roadbook, figés dans `data/trace.js`.
- **Leaflet 1.9.4** (BSD-2-Clause), vendorisé dans `vendor/leaflet/`.
- **Polices** : Fraunces (Undercase Type, SIL OFL 1.1) et Inter (Rasmus Andersson, SIL OFL 1.1), sous-ensembles latins auto-hébergés.

Les textes éditoriaux des fiches (résumés, particularités) reformulent les informations du roadbook ; les faits généraux viennent des articles Wikipédia liés.

## Ce qui a été vérifié (et ce qui ne l'a pas été)

Vérifié dans un navigateur automatisé (Chromium) sur le serveur statique local, en **1440 px** et en **390 px** :

- aucune erreur JavaScript ni erreur console ;
- 63 marqueurs et 26 tronçons de tracé rendus, tuiles OpenStreetMap chargées ;
- fiches : ouverture au clic d'un marqueur, contenu (coordonnées, région, pays, photos en plus, particularités, bloc Wikipédia, crédits), sans lien vers un jour ;
- synchronisation dans les deux sens : pastille J1–J19 → carte + itinéraire ; marqueur → jour encadré + pastille ; puce de lieu de l'itinéraire ou bouton d'un bonus → carte + fiche ; retour à la carte à la fermeture ;
- galerie : ouverture, navigation clavier (← → Échap), crédits ;
- checklist : cases cochées et conservées dans `localStorage` ;
- 82 images chargées, 0 cassée ; aucune image générée par IA ;
- absence de débordement horizontal sur mobile (390 px).

Contrôle visuel : captures dans [`captures/`](captures/) (accueil, étapes, jour 4, carte, fiche, galerie, pratique, bonus ; mobile : accueil, jour 12, carte, carte jour 15, fiche, retour carte, galerie, visionneuse, menu ; `avant/` et `apres/` pour la passe mobile, `nav-avant/` et `nav-apres/` pour la passe navigation, `segment-avant/` et `segment-apres/` pour le découpage en vues, `peaufinage-avant/` et `peaufinage-apres/` pour la passe de finition, `simplification-avant/` et `simplification-apres/` pour la simplification du layout, `pratique-onglets-avant/` et `pratique-onglets-apres/` pour le retour aux onglets de la Pratique, `jours-selecteur-avant/` et `jours-selecteur-apres/` pour le sélecteur de jour, `jours-photos-avant/` et `jours-photos-apres/` pour les flèches du bas, les fiches sans puces de jour et les photos en plus).

### Passe de finition mobile (23 décembre 2026)

Refaite dans Chromium émulé en **390 × 844** et **360 × 740** (avec et sans émulation tactile) et en **844 × 390** (paysage) ; captures avant/après dans `captures/avant/` et `captures/apres/`.

- **Lecture** : corps de texte 16–17 px sur mobile, crédits photo 12 px, légendes et libellés relevés (11,5–12 px), marges et interlignes ajustés, titres longs sur deux lignes sans débordement.
- **Cibles tactiles** : pastilles de jour, puces de lieux, puces de jours de la fiche, légende, zoom de la carte, boutons Carte / Menu, cases de la checklist, liens de contact, résumés « Crédits » : toutes à 44 px minimum ; marqueurs de la carte : pastille de 30 px dans une zone tactile de 44 px. Les liens en plein texte (crédits, légendes) restent des liens de texte.
- **Menu** : la barre supérieure reste au-dessus du menu (bouton « Fermer » visible), le focus va au premier lien, la tabulation boucle dans le menu, Échap et le bouton referment, le focus revient au bouton « Menu ».
- **Carte** : chargée seulement à l'approche de la section (Leaflet, tuiles et 63 marqueurs en différé) ; hauteur 62 % de l'écran (`dvh`) ; un doigt fait défiler la page, deux doigts déplacent et zooment la carte (indiqué sous la carte sur écran tactile) ; zoom + / − et légende en 44 px ; la pastille du jour sélectionné se recentre dans la bande.
- **Fiche plein écran** : verrouillage du défilement fiable (corps en position fixe, position restituée à la fermeture), fermeture 44 px toujours visible, boutons sur toute la largeur en 44 px, zones sûres respectées.
- **Itinéraire** : saut direct au-delà de 2,5 écrans, défilement doux en dessous ; le jour visé arrive sous la barre (68 px) avec la barre visible et un surlignage bref ; après un saut depuis une puce de lieu, la carte est en haut de l'écran et la fiche s'ouvre.
- **Visionneuse** : fond opaque, boutons 46–48 px, glisser à gauche/droite change de photo, glisser vers le bas ferme, retour du focus et de la position ; `srcset` 800/1600 px.
- **Écran** : `viewport-fit=cover` et zones sûres (`env(safe-area-inset-*)`) pour la barre, le menu, la fiche, la légende et la visionneuse ; mode paysage téléphone compacté (accueil et carte).
- **Performances** (réseau bridé 1,6 Mbit/s, 150 ms, processeur ×4) : premier chargement ~398 Ko en 15 requêtes, FCP ~1,2 s, `load` ~2,5 s ; Leaflet (147 Ko), les tuiles et les 63 marqueurs ne sont plus chargés au premier affichage ; images `loading="lazy"` + `decoding="async"`, polices auto-hébergées, `prefers-reduced-motion` respecté.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 844 × 390 (paysage), 63 marqueurs, 19 jours, 3 étapes, 33 articles Wikipédia, 62 photos de fiches + ouverture.

### Passe de simplification de la navigation (23 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/nav-avant/` et `captures/nav-apres/`.

- **Barre supérieure toujours visible** (elle s'effaçait au défilement vers le bas) ; sur téléphone, elle porte un bouton **Carte** en plus de **Menu**.
- **Menu téléphone** : 3 liens au lieu de 5 (Itinéraire, Galerie, Pratique). « Accueil » est le nom du site ; « Carte interactive » est le bouton **Carte** de la barre, accessible même menu ouvert.
- **Carte** : bouton flottant « Recentrer » supprimé (la pastille « Tout le voyage » fait la même chose) ; réglage de fond OpenStreetMap / Relief supprimé (un seul fond).
- **Fiche** : boutons « Recentrer sur le lieu » et « Aller au jour dans l'itinéraire » supprimés ; les puces « Dans l'itinéraire » sont remontées juste sous les coordonnées et restent le seul chemin vers le jour ; la ligne « Jours » des faits, qui les doublait, est retirée.
- **Accueil** : la flèche de descente décorative est retirée (les deux boutons suffisent).
- **Libellés** : « Carte interactive » et « Pratique & crédits » deviennent **Carte** et **Pratique**, comme dans la barre.
- **Résultat** : Carte en 1 clic depuis n'importe où (avant : 2 à 3 sur téléphone, et il fallait remonter pour faire réapparaître la barre) ; jour précis en 1 geste sur la carte, en 2 clics depuis l'accueil sur téléphone (avant 3), en 1 clic depuis une fiche.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440, cibles 44 px, carte 62dvh, menu (focus piégé, Échap), visionneuse, 63 marqueurs, 19 jours, 3 étapes, 33 articles Wikipédia, 62 photos de fiches + ouverture, aucun bouton mort.

Non vérifié : rendu sur un vrai téléphone Android et sur Safari/iOS ; comportement hors ligne complet ; performances réseau réelles sur mobile.

### Passe de découpage en vues (23 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/segment-avant/` et `captures/segment-apres/`.

- **Cinq vues séparées** : Accueil, Itinéraire (un jour à la fois), Carte, Galerie, Pratique (cinq onglets). Une seule est affichée ; les autres sont masquées (`hidden`). La carte et Leaflet ne se chargent qu'à l'ouverture de la vue Carte.
- **Adresses** : `#/accueil`, `#/jour/<1-19>`, `#/carte`, `#/carte/<lieu>`, `#/galerie`, `#/pratique/<onglet>` ; anciennes ancres conservées. Navigation par `history.pushState` + `popstate`/`hashchange`.
- **Historique** : le bouton retour du téléphone referme la fiche ou le menu et revient à la vue, au jour ou à l'onglet précédents.
- **Accueil** : hero compacté, détail du voyage replié dans « Le voyage en détail », chiffres sur une ligne, cartes d'étape sans le résumé (le résumé est dans le segment « Étape » de l'Itinéraire), grille des 19 jours. Le pied de page n'est affiché que sur l'Accueil.
- **Itinéraire** : un seul jour rendu ; bande collante J1–J19 ; lieux du jour sur une ligne glissante ; segments repliables (étape, au programme, douane, bonus, option, nuit) ; boutons jour précédent / suivant ; 19 adresses partageables.
- **Fiche** : photo 16/9, « Particularités » et « Wikipédia » repliées ; les puces « Dans l'itinéraire » sont des liens vers `#/jour/<n>`.
- **Galerie** : 3 colonnes sur téléphone (18 vignettes sur un écran, légendes réservées à la visionneuse et aux lecteurs d'écran), mosaïque plus basse sur ordinateur.
- **Pratique** : cinq onglets (Réservations, Checklist, Bonus, Contacts, Crédits) ; cartes de réservation compactées ; bonus repliés (résumé = titre + « Bonus optionnel n », détail et bouton « Voir sur la carte » au dépliage).
- **Hauteurs mesurées (390 × 844, 1 écran = 844 px)** : Accueil 1 649 px (avant 3 134 px), un jour 1 086 à 1 688 px (J12 le plus long ; avant 2 434 px pour J12 et 31 512 px pour les 19 jours empilés), Carte 905 px, Galerie 887 px (avant 1 988 px), Pratique 1 015 à 1 592 px selon l'onglet (avant 7 802 px), fiche 939 px. Page entière avant : 45 774 px.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440, 63 marqueurs, 19 jours, 3 étapes, 33 articles Wikipédia, 18 photos de galerie, visionneuse (clavier, glisser), checklist conservée après rechargement, fiche ouverte depuis la carte et par URL directe, retour du téléphone, 19 jours et 3 étapes cliquables depuis l'Accueil.

Non vérifié pour cette passe : vrai téléphone Android, Safari/iOS (bouton retour et défilement), lecteur d'écran réel, performances réseau réelles.

### Passe de finition (23 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/peaufinage-avant/` et `captures/peaufinage-apres/`.

- **Titre jamais caché sous les barres** : chaque vue commence sous la barre du haut (marge égale à sa hauteur réelle, mesurée en JS dans `--topbar-h` et `--daybar-h`), la barre est pleine sur les vues (plus de translucidité qui laissait voir le titre coupé), la bande J1–J19 se cale sous la barre (`top: calc(var(--topbar-h) + safe-area)`), `scroll-padding-top` et `scroll-margin-top` tiennent compte des deux barres, et la page revient en haut à chaque changement de vue ou de jour (`history.scrollRestoration = 'manual'`). Avant, le titre de l'Itinéraire commençait à 14 px du haut, donc derrière la barre de 60 px.
- **Entête d'un jour simplifié** : l'étape n'apparaît plus qu'une fois, en petite ligne repliable sous le titre (« Étape I · nom » ; dates, nombre de jours et résumé au dépliage). Le gros bloc « ÉTAPE I » au-dessus du jour et la pastille « Étape I » redondante sont retirés. Le paragraphe d'introduction de l'Itinéraire est replié dans « Le voyage en détail » sur l'Accueil.
- **Bande J1–J19 lisible et défilante** : puces de 46 px, la 7e puce est coupée par le bord droit (amorce visible), dégradé aux bords gauche/droit selon ce qu'il reste à faire défiler (classes `can-left` / `can-right` mises à jour au défilement et au redimensionnement), jour courant recentré horizontalement (sans toucher au défilement vertical). Même dégradé sur la bande de la carte.
- **Accueil compacté** : texte d'introduction replié dans « Le voyage en détail », titre de section plus sobre, marges resserrées, cartes d'étape et grille des 19 jours plus denses (7 / 7 / 5 sur 390 px).
- **Finition générale** : légendes photo plus discrètes (10,5 px, interligne 1,4, lien conservé), espacements verticaux resserrés dans le jour, la fiche et les onglets, la bande « Lieux du jour » ne s'accroche plus au premier lieu (le libellé « Lieux du jour » reste visible), titre de la Galerie passé en clair sur fond sombre.
- **Hauteurs mesurées (390 × 844, 1 écran = 844 px)** : Accueil 1 355 px = 1,61 écran (avant 1 649 px = 1,95), Jour 1 1 042 px = 1,23 (avant 1 140 px = 1,35), Jour 12 1 541 px = 1,83 (avant 1 688 px = 2,00). À 360 × 740 : Accueil 1 461 px = 1,97 écran (avant 1 779 px = 2,40), Jour 1 1 023 px = 1,38, Jour 12 1 616 px = 2,18. Les vues Carte (957 px), Galerie (939 px) et Pratique (1 278 à 1 642 px) gagnent la hauteur de la barre du haut, qui ne recouvre plus leur entête.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440 ; 63 marqueurs, 19 jours, 3 étapes, 18 photos de galerie ; titre visible au chargement direct de `#/jour/1` et `#/jour/12`, après un clic depuis l'Accueil ou la Carte, et au retour du téléphone ; bande centrée sur J1, J12 et J19 ; marqueur → fiche → retour ; menu → Galerie → visionneuse (clavier) ; onglets de la Pratique et checklist conservée après rechargement.

Non vérifié pour cette passe : vrai téléphone Android (le rendu et le défilement horizontale de la bande y sont à confirmer), Safari/iOS, lecteur d'écran réel.

### Simplification du layout (24 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/simplification-avant/` (site en ligne avant la passe) et `captures/simplification-apres/`.

Principe : un besoin, un seul chemin ; moins de petites étiquettes ; tout le contenu et toutes les adresses sont conservés.

- **Navigation générale** : barre du haut inchangée dans son principe (téléphone : nom du site, **Carte**, **Menu** ; ordinateur : les quatre liens). Le menu du téléphone perd ses numéros « 01 / 02 / 03 » (Itinéraire, Galerie, Pratique).
- **Accueil** : le bouton « Explorer la carte » est retiré (la carte reste à un geste par le bouton **Carte** de la barre) ; il ne reste que « Lire l'itinéraire ». La grille « Les 19 jours » (19 puces J1–J19) est retirée : les 3 cartes d'étape sont le seul chemin vers l'Itinéraire (chacune ouvre le premier jour de l'étape), et les 19 jours restent tous accessibles par la bande J1–J19 de l'Itinéraire. Le petit sur-titre « Le voyage » est retiré (le titre de section suffit) ; la pastille « Étape I / II / III » posée sur la photo des cartes est fusionnée dans la ligne de dates (« Étape I · 24 – 27 décembre · 4 jours »).
- **Itinéraire (un jour)** : les boutons « Jour précédent / Jour suivant » en bas sont retirés ; la bande collante J1–J19 est le seul changement de jour. Les cinq sections repliables du jour (au programme avec son compteur « N étapes », douane, bonus optionnel, option, nuit · bivouac) deviennent des blocs toujours lisibles, sans flèche ni compteur ; seul le résumé d'étape reste repliable (une ligne sous le titre). Le sur-titre « Itinéraire » au-dessus du titre de la vue est retiré.
- **Carte** : la légende n'est plus un menu de 10 filtres à bascule avec compteurs : c'est une légende de lecture (pastille de couleur + nom de la catégorie), toujours repliable sur téléphone. Les 63 lieux restent tous visibles sur la carte. Le sur-titre « Carte interactive » est retiré.
- **Fiche d'un lieu** : les pastilles de catégories (`ftag`) deviennent une seule ligne de texte (ex. « ● Parcs & glaciers · Bonus optionnel ») ; les mentions « Article / Aucun article » et le nombre de particularités disparaissent des résumés repliables ; le badge « W / Wikipédia francophone » est retiré (la langue reste dans le crédit de l'article).
- **Galerie** : inchangée (18 photos, visionneuse) ; le sur-titre « Galerie » est retiré puisqu'il répétait le nom de la vue dans la barre.
- **Pratique** : les cinq onglets sont conservés (une seule barre de section, contenu court dessous), mais sans double titre : les sur-titres « Avant de partir », « Checklist », « Suggestions » (pastille), « Contacts » et « Sources & crédits » sont retirés, chaque onglet garde son titre. Les boutons « Voir sur la carte » et les options deviennent de vrais liens vers `#/carte/<lieu>`. Chaque onglet garde son adresse (`#/pratique/checklist`…). Une première version empilait les cinq sections sur une seule page (5 697 px sur téléphone) : elle a été écartée parce qu'elle rallongeait trop le défilement.
- **Hauteurs mesurées (390 × 844, 1 écran = 844 px ; site en ligne avant → après)** : Accueil 1 235 px → 1 041 px (1,46 → 1,23 écran), Jour 12 1 557 px → 1 962 px (toutes les sections du jour sont désormais ouvertes d'emblée ; avant, elles étaient repliées), Carte 957 px → 930 px, Galerie 909 px → 882 px, Pratique : un onglet de 1 088 à 1 592 px selon l'onglet (avant : 1 278 à 1 642 px). À 360 × 740 : Accueil 1 042 px, Jour 12 2 021 px, Carte 881 px, Galerie 850 px, Pratique 1 088 à 1 592 px. À 1440 × 900 : Accueil 2 028 px, Jour 12 1 940 px, Carte 1 130 px, Galerie 1 823 px, Pratique 859 à 1 205 px selon l'onglet.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440 ; 63 lieux (chacun ouvre sa fiche par `#/carte/<lieu>`), 19 jours (chacun s'ouvre par la bande, titre sous la barre, retour du téléphone), 3 étapes (cartes de l'Accueil et ancres `#etape-1/2/3`), 33 articles Wikipédia et 18 photos de galerie conservés, visionneuse (clavier, Échap), checklist cochée et conservée après rechargement, fiche ouverte par marqueur, par puce de lieu, par lien de bonus et par adresse directe, anciennes ancres (`#jour-12`, `#itineraire`, `#carte`, `#checklist`, `#etape-2`) ; depuis Pratique, « Voir sur la carte » (bonus) et les options ouvrent la fiche et le retour revient sur l'onglet Bonus ; le retour du téléphone revient à l'onglet précédent.

Non vérifié pour cette passe : vrai téléphone Android, Safari/iOS, lecteur d'écran réel.

### Sélecteur de jour (25 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/jours-selecteur-avant/` (bande J1–J19 avant) et `captures/jours-selecteur-apres/`.

- **Le problème** : sur téléphone, la bande collante J1–J19 défilait horizontalement ; on n'en voyait qu'environ 6 jours (J7 coupée), sans rien qui dise qu'il y en a 19 ni où l'on est. Atteindre J14 demandait de faire défiler la bande à l'aveugle.
- **La solution** : la bande est remplacée par un seul bouton collant, grand (48 px), qui affiche en permanence le jour lu : **Jour 12 · 4 janv. · Étape III** (numéro, date, étape). Un appui ouvre le sélecteur : une feuille du bas sur téléphone, un panneau centré sur ordinateur, avec les 19 jours en grille de 4 cases, groupés par les 3 étapes (couleur et dates de l'étape), chaque case donnant le numéro, la date et le lieu, et le jour lu étant rempli de la couleur de son étape. Tout est visible sans défilement (390 et 360 px), chaque case fait au moins 48 px ; un appui choisit le jour et referme le panneau. Aucune nouvelle adresse : `#/jour/N` reste inchangée.
- **Comportement du panneau** : focus piégé dans le panneau (Tab / Maj+Tab), Échap, croix ou appui sur le fond referment, le bouton retour du téléphone referme et rend le focus au bouton du jour, le panneau se referme aussi au changement de vue. Le jour choisi remplace l'entrée du panneau dans l'historique : le retour du téléphone ramène au jour lu avant, sans rouvrir le panneau. Le jour courant ouvre le panneau avec sa case déjà marquée et ciblée ; choisir le jour déjà lu referme et revient en haut du jour.
- **Hauteurs mesurées (avant → après)** : bouton collant des jours 63 px → 59 px sur téléphone (390 et 360), 74 px → 60 px sur ordinateur ; entête collant complet (barre du haut + barre des jours) 123 px → 119 px sur téléphone (barre du haut 60 px inchangée), 142 px → 128 px sur ordinateur (barre du haut 68 px inchangée). Hauteur totale d'un jour (J12) : 1 923 px → 1 919 px à 390 × 844, 2 021 px → 2 017 px à 360 × 740, 1 940 px → 1 926 px à 1440 × 900 ; le changement n'ajoute donc aucune hauteur. Panneau : 577 px de haut, les 19 cases entièrement visibles à 390 (cases de 85 × 78 px) et à 360 (78 × 78 px) ; 560 × 578 px centré à 1440.
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440 ; les 19 jours s'ouvrent depuis le panneau (J1, J12, J19 testés en détail, puis les 19 en boucle), bon titre et bon bouton à jour, retour en haut du jour ; changement de jour depuis le panneau vers J1, J12 et J19 ; Échap, croix, fond et bouton retour du téléphone referment le panneau avec retour du focus au bouton du jour ; le panneau reste collé sous la barre du haut pendant la lecture (positions mesurées à 700 px de défilement) ; carte (63 marqueurs, pastille J12 qui estompe 55 marqueurs, fiche par marqueur, retour), puce de lieu vers la fiche et retour au jour, galerie (18 photos, visionneuse 2 / 18, Échap), checklist conservée après rechargement, anciennes ancres (`#jour-12`, `#itineraire`, `#etape-2`, `#checklist`, `#pratique`, `#carte`) et adresse directe `#/jour/19`.

Non vérifié pour cette passe : vrai téléphone Android, Safari/iOS (bouton retour et défilement), lecteur d'écran réel.

### Flèches de jour, fiches sans puces de jour et photos en plus (25 décembre 2026)

Testée dans Chromium émulé en **390 × 844** et **360 × 740** (tactile) et en **1440 × 900** ; captures dans `captures/jours-photos-avant/` (site publié avant la passe) et `captures/jours-photos-apres/`.

- **Retiré — puces de jour des fiches** : la section « Dans l'itinéraire » (pastilles-liens J12, J13, J14, J15, J16 pour le parc Torres del Paine, par exemple) est supprimée des 63 fiches lieu. Plus aucun lien vers `#/jour/N` dans une fiche ; un lieu ne mène plus à un jour.
- **Retiré — liens d'un jour à l'autre** : le contenu d'un jour ne contient plus aucun lien vers un jour (il n'en contenait déjà aucun en dehors des puces de lieu qui ouvrent la Carte). Seuls le bouton collant et le sélecteur des 19 jours permettent de changer de jour, avec les nouvelles flèches du bas.
- **Ajouté — flèches en bas du jour** : une flèche « Jour précédent · Jour N−1 » à gauche et une flèche « Jour suivant · Jour N+1 » à droite, sous « Ensuite », dans le style épuré du site (boutons, pas de lien `#/jour/N`). Cibles de 62 à 64 px de haut (≥ 48 px), libellés lisibles et `aria-label` complets (« Jour précédent : Jour 11 »). J1 n'a pas de flèche précédente, J19 n'a pas de flèche suivante. Un clic change de jour, met à jour l'adresse (`#/jour/13`), le bouton collant et le titre, et remonte en haut du jour ; le bouton retour du téléphone ramène au jour précédent.
- **Ajouté — photos** : 70 nouvelles photos réelles sous licence libre (Wikimedia Commons, auteur + licence + page du fichier, aucun doublon avec l'existant), téléchargées et converties en WebP 1600 px et 800 px, chargées en différé.
  - **Par lieu** : 1 photo en plus dans 50 fiches, 2 dans les 10 lieux qui reviennent sur plusieurs jours (Parc Torres del Paine, Cendyr Nueva Imperial, Pucón, Llanquihue, Puerto Río Tranquilo, Confluencia, El Calafate, Puente Río Serrano, Mirador Cóndor, Punta Arenas). Trois lieux n'en ont pas (Tapi Aike, déjà sans photo ; El Cerrito et Cerro Dorotea, faute de photo pertinente).
  - **Par jour** : 2 photos en plus sous la photo principale (petite rangée de deux images avec crédit sous chacune), soit 3 photos par jour, 19 jours sur 19. Elles sont prises parmi les photos des lieux du jour.
  - **Galerie** : 18 photos → 36 photos (18 photos en plus, une par lieu).
  - **Comptes** : lieux 62 → 132 photos (62 principales + 70 en plus) ; jours 19 → 57 affichées (19 principales + 38 en plus, reprises des lieux) ; galerie 18 → 36 ; crédits photo 63 → 132 (photo d'ouverture comprise). Fichiers : 126 → 266 WebP, `assets/img/` de 18,7 Mo à 34,9 Mo, site complet ~36 Mo ; un jour sur téléphone charge 3 photos (environ 0,5 à 0,9 Mo).
  - **Crédits** : crédit affiché sous chaque photo (jour et fiche), dans la légende de la galerie et dans la visionneuse ; la liste « Pratique → Crédits » compte les 132 crédits.
- **Hauteurs mesurées (jour 12)** : total du jour 1 919 px → 1 963 px à 390 × 844, 2 017 px → 2 050 px à 360 × 740, 1 926 px → 1 950 px à 1440 × 900 (rangée de deux photos et flèches comprises). Entête collant inchangé : 119 px sur téléphone (barre du haut 60 px + jour 59 px), 128 px sur ordinateur (68 px + 60 px).
- **Vérifié** : 0 erreur console, 0 débordement horizontal à 390, 360 et 1440 ; les 19 jours (chacun : 3 photos chargées et créditées, flèche précédente à partir de J2, flèche suivante jusqu'à J18, 0 lien vers `#/jour/N` dans le contenu) ; flèches J12 → J13 → J12, J19 → J18 ; les 63 fiches ouvrent sans lien vers un jour et sans « Dans l'itinéraire », photos en plus chargées et créditées ; fiche multi-jours du parc Torres del Paine (2 photos en plus, avant : 5 pastilles de jour) ; sélecteur de jour (19 cases, Échap rend le focus au bouton) ; carte (63 marqueurs, pastille J12 qui estompe 55 marqueurs, retour de fiche) ; galerie (36 photos chargées, visionneuse 36 / 36, Échap) ; onglets Pratique, crédits photo (132 entrées), checklist ; Accueil (3 cartes d'étape, liens `#/jour/N` autorisés uniquement là, dans l'entête/menu et le lien d'évitement).

Non vérifié pour cette passe : vrai téléphone Android, Safari/iOS, lecteur d'écran réel ; pertinence de chaque photo appréciée par échantillon visuel, pas une à une sur 70.

## Limites connues et reste à faire

- **Tapi Aike** (simple point de passage sur la RN40) n'a pas de photo libre pertinente sur Commons : sa fiche s'affiche sans photo. **El Cerrito** et **Cerro Dorotea** ont leur photo principale, mais aucune photo en plus pertinente n'a été trouvée.
- **Photos en plus** : les photos ajoutées viennent de Commons (géolocalisation autour du lieu, contrôle visuel et relecture des titres) ; quelques descriptions et titres sont en espagnol ou en anglais. Le crédit complet reste accessible sous chaque photo et dans « Pratique → Crédits ».
- **Coordonnées hors roadbook** : 18 lieux (bonus, belvédères, sentiers, Paine Grande, refuge, parc Torres del Paine) n'ont pas de coordonnées dans le roadbook ; elles proviennent d'OpenStreetMap, de Wikidata ou de l'article Wikipédia et sont signalées dans chaque fiche (« Coordonnées absentes du roadbook… »). Le bivouac de la Y-150 est placé à la Portería Laguna Amarga, à titre indicatif.
- **Articles Wikipédia** : 33 lieux seulement ont un article vérifié (souvent francophone, sinon hispanophone) ; les autres fiches affichent « Aucun article vérifié correspondant à ce lieu ». Aucun article n'a été attribué sans contrôle de coordonnées.
- **Tracé** : itinéraire routier indicatif calculé par OSRM à partir des points réels ; les traversiers, la croisière et les randonnées sont des lignes droites en pointillés. Les détours bonus ne sont pas tracés sur la carte.
- **Fond de carte** : OpenStreetMap standard uniquement (adouci par CSS).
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
