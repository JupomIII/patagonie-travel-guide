/* Informations pratiques — source : roadbook « Patagonie en truck camper » (21 déc. 2026). */
window.PRATIQUE = {
  reservations: [
    { titre: "Documents véhicule", quand: "À vérifier à Santiago", statut: "À vérifier",
      detail: "Original du Permiso Notarial (autorisation de sortie du territoire, entrées multiples Chili ↔ Argentine), carte grise (Padrón), assurance internationale SOAPEX / Mercosur." },
    { titre: "Kayak Marble Caves", quand: "31 décembre, le matin", statut: "À réserver",
      detail: "Tour de 3 h (~45 000 à 60 000 CLP / personne). Réserver auprès de Journey of Life, WhatsApp Cormorán (+56 9 9153 9021) ou Nunatak (+56 9 5144 8060)." },
    { titre: "Flexipass Los Glaciares", quand: "2 au 4 janvier", statut: "À acheter",
      detail: "Flexipass 3 días (100 000 ARS / personne, date de début 2 janvier) sur ventaweb.apn.gob.ar. Couvre Fitz Roy, Laguna Torre et glacier Perito Moreno.",
      lien: { label: "ventaweb.apn.gob.ar", url: "https://ventaweb.apn.gob.ar" } },
    { titre: "Billet Torres del Paine", quand: "4 au 8 janvier", statut: "À acheter",
      detail: "Billet « Plus d'une journée » (More than 1 day, 48 500 CLP / personne, date d'entrée 4 janvier) sur pasesparques.cl. Les QR codes sont scannés à Portería Laguna Amarga.",
      lien: { label: "pasesparques.cl", url: "https://pasesparques.cl" } },
    { titre: "Catamaran walk-in", quand: "6 janvier", statut: "Espèces à prévoir",
      detail: "Appoint exact en espèces : 28 000 CLP ou 31 $ USD par personne et par trajet (56 000 CLP / 62 $ USD aller-retour par personne, dès 11 ans). Vérifier sur catamaranpehoe.com si des places se libèrent à 72 h du départ, pour le 6 ou 7 janvier.",
      lien: { label: "catamaranpehoe.com", url: "https://catamaranpehoe.com" } },
    { titre: "Applications hors ligne", quand: "Avant de partir", statut: "À installer",
      detail: "iOverlander pour les spots gratuits, et cartes hors ligne Google Maps / Maps.me pour le Chili et l'Argentine." }
  ],
  checklist: [
    { groupe: "Avant le départ", items: ["Permiso Notarial original (entrées multiples Chili ↔ Argentine)", "Carte grise du véhicule (Padrón)", "Assurance internationale SOAPEX / Mercosur", "Flexipass 3 días Los Glaciares (ventaweb.apn.gob.ar)", "Billet « Plus d'une journée » Torres del Paine (pasesparques.cl)", "Kayak Marble Caves réservé (Journey of Life, Cormorán ou Nunatak)", "iOverlander installé", "Cartes hors ligne Google Maps / Maps.me (Chili et Argentine)"] },
    { groupe: "Dans le camper", items: ["Espèces : appoint exact pour le catamaran du 6 janvier (28 000 CLP ou 31 $ USD par personne et par trajet)", "~11 510 CLP (~17 $ CAD) pour le traversier de Caleta La Arena", "Lampe frontale pour le départ de 4 h 15 à Laguna Amarga", "Jerrican de 20 L pour le plein de Bajo Caracoles", "Frigo vidé de tout fruit, légume, viande ou fromage frais avant la douane", "Petit papier blanc PDI à conserver après le contrôle chilien", "Taxis d'El Chaltén confirmés par WhatsApp la veille", "Vérifier catamaranpehoe.com à 72 h du départ (3 janvier)"] }
  ],
  contacts: [
    { groupe: "Urgences Chili", items: [ { label: "Carabineros (police)", valeur: "133", tel: "133" }, { label: "Ambulance", valeur: "131", tel: "131" } ] },
    { groupe: "Urgences Argentine", items: [ { label: "Police", valeur: "101", tel: "101" }, { label: "Ambulance", valeur: "107", tel: "107" } ] },
    { groupe: "Taxis et remises à El Chaltén", items: [ { label: "Huemul Travel", valeur: "+54 2902 50-6953", tel: "+542902506953" }, { label: "Via Chaltén", valeur: "+54 2966 54-3265", tel: "+542966543265" }, { label: "Taxi El Husky", valeur: "+54 2966 23-4534", tel: "+542966234534" } ] },
    { groupe: "Kayak à Puerto Río Tranquilo", items: [ { label: "Cormorán (WhatsApp)", valeur: "+56 9 9153 9021", tel: "+56991539021" }, { label: "Nunatak", valeur: "+56 9 5144 8060", tel: "+56951448060" } ] },
    { groupe: "Catamaran Pehoé", items: [ { label: "Service client", valeur: "reservas@catamaranpehoe.com", mail: "reservas@catamaranpehoe.com" } ] }
  ],
  bonus: [
    { n: 1, titre: "Route des Sept Lacs", quand: "27 décembre, juste après la douane argentine", lieu: "sept-lacs",
      detail: "Crochet vers le nord sur la Ruta 40 : Lago Espejo et mirador Lago Correntoso. Lacs émeraude et turquoise, forêts de hêtres.", plus: "+35 km, +30 min aller-retour" },
    { n: 2, titre: "Canyon de la Piedra Parada & Cañadón de la Buitrera", quand: "28 décembre, entre El Bolsón et Esquel/Tecka", lieu: "piedra-parada",
      detail: "Monolithe volcanique de 210 m dressé seul dans la vallée, puis canyon étroit aux parois verticales de 150 m.", plus: "+80 km, +1 h 30 de route aller-retour, plus 45 min de marche" },
    { n: 3, titre: "Mirador de los Cóndores", quand: "1er janvier, en fin d'après-midi, à El Chaltén", lieu: "mirador-condores-chalten",
      detail: "Crête où planent les condors des Andes, vue sur le village et le Fitz Roy doré par le coucher du soleil.", plus: "3 km à pied, ~1 h 30 aller-retour" },
    { n: 4, titre: "Chorrillo del Salto", quand: "3 janvier, à El Chaltén", lieu: "chorrillo-del-salto",
      detail: "Cascade de 20 m à 4 km au nord du village d'El Chaltén sur la RP41.", plus: "+8 km, +10 min de route aller-retour, plus 10 min de marche" }
  ],
  options: [
    { titre: "Baignade matinale aux Termas Geométricas", quand: "26 décembre au matin", lieu: "termas-geometricas", plus: "Option « si souhaité »" },
    { titre: "Laverap d'El Bolsón", quand: "28 décembre", lieu: "el-bolson", plus: "Option plus facile pour garer le camper" },
    { titre: "Mirador Cerro Dorotea", quand: "8 janvier, à Puerto Natales", lieu: "cerro-dorotea", plus: "1 h 30 aller-retour" },
    { titre: "Phare San Isidro à pied", quand: "9 janvier, au sud de Punta Santa María", lieu: "faro-san-isidro", plus: "Marche côtière de +15 km" }
  ]
};
