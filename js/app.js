/* ==========================================================================
   Patagonie en truck camper — application du site (vanilla JS, sans build)
   Données : data/lieux.js, data/jours.js, data/trace.js, data/pratique.js, data/galerie.js
   Découpage en vues séparées, adressées par le fragment d'URL :
     #/accueil · #/carte · #/carte/<lieu> · #/jour/<1-19> · #/galerie
     #/pratique/<reservations|checklist|bonus|contacts|credits>
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Utilitaires ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  const pad = n => (n < 10 ? '0' : '') + n;
  const ROMAIN = ['', 'I', 'II', 'III'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
  // Téléphone / tablette tactile : un doigt fait défiler la page, deux doigts déplacent la carte.
  const isTouch = () => window.matchMedia('(pointer: coarse)').matches;

  /* ---------- 2. Catégories de lieux (couleur, libellé, pictogramme) ---------- */
  const svg = inner => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  const CATS = {
    ville:      { label: 'Villes & étapes', color: '#3d4c59', icon: svg('<path d="M3 21h18M5 21V10l5-3v14M10 21V4h8v17M18 21V11h3v10"/><path d="M12.6 8h.01M15.4 8h.01M12.6 11.5h.01M15.4 11.5h.01M12.6 15h.01M15.4 15h.01"/>') },
    bivouac:    { label: 'Bivouacs gratuits', color: '#2f6b57', icon: svg('<path d="M12 4 3 20h18L12 4Z"/><path d="M12 11.5 8.4 20M12 11.5l3.6 8.5"/>') },
    parc:       { label: 'Parcs & glaciers', color: '#4f6b33', icon: svg('<path d="M12 3 6 12h3l-4 6.5h14L15 12h3L12 3Z"/><path d="M12 18.5V21"/>') },
    randonnee:  { label: 'Randonnées', color: '#b25a2a', icon: svg('<path d="M2.5 20 10 6.5l4 7.5 2.2-3.4L21.5 20h-19Z"/><path d="M10 6.5 12.2 10"/>') },
    mirador:    { label: 'Miradors & points de vue', color: '#b9841a', icon: svg('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/>') },
    site:       { label: 'Sites naturels & culturels', color: '#8a3d33', icon: svg('<path d="M4 8h3l1.6-2h6.8L17 8h3v11.5H4V8Z"/><circle cx="12" cy="13.6" r="3.2"/>') },
    traversier: { label: 'Traversiers, catamarans & croisières', color: '#2c5f88', icon: svg('<path d="M3 16.5h18L18.6 20H5.4L3 16.5Z"/><path d="M6.5 16.5V9.5h11v7M12 9.5V4.5l4.5 5"/>') },
    kayak:      { label: 'Kayak', color: '#1f8a96', icon: svg('<path d="M4.5 19.5 19.5 4.5"/><ellipse cx="7" cy="7" rx="4.2" ry="2" transform="rotate(-45 7 7)"/><ellipse cx="17" cy="17" rx="4.2" ry="2" transform="rotate(-45 17 17)"/>') },
    frontiere:  { label: 'Postes frontière', color: '#6a5a8c', icon: svg('<path d="M6 21V4M6 4h12l-2.4 4L18 12H6"/>') },
    passage:    { label: 'Points de passage', color: '#7c7268', icon: svg('<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>') }
  };
  const CAT_ORDER = Object.keys(CATS);
  const EC = { 1: '#4e7a52', 2: '#b06c2e', 3: '#2f6478' };

  /* ---------- 3. Index des données ---------- */
  const LIEUX = window.LIEUX || [];
  const ETAPES = window.ETAPES || [];
  const JOURS = window.JOURS || [];
  const TRACE = window.TRACE || [];
  const PRATIQUE = window.PRATIQUE || {};
  const GALERIE = window.GALERIE || [];
  const PHOTOS = window.PHOTOS || { lieux: {}, jours: {} };
  const HERO = window.HERO || null;
  const byId = {};
  LIEUX.forEach(p => { byId[p.id] = p; });
  const jourByN = {};
  JOURS.forEach(j => { jourByN[j.n] = j; });
  const etapeByN = {};
  ETAPES.forEach(e => { etapeByN[e.id] = e; });
  const primaryCat = p => (p.cat && p.cat[0]) || 'site';
  const catColor = p => (CATS[primaryCat(p)] || CATS.site).color;
  const isBonus = p => !!(p.bonus || p.option);

  // state.view : vue affichée ; state.jour : jour affiché dans l'Itinéraire ;
  // state.day : jour sélectionné sur la carte ('all' ou numéro) ; state.place : fiche ouverte.
  const state = { day: 'all', place: null, view: null, jour: null, tab: null, mapReady: false };
  let currentRoute = null;

  // Verrouille le défilement de la page (fiche, galerie, menu). Le corps passe en position
  // fixe (fiable sur iOS) et la position de lecture est mémorisée puis restituée.
  let lockY = 0;
  function jumpTo(y) {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    void root.offsetHeight; // applique le style avant le saut (sinon le défilement doux CSS reprend la main)
    window.scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = prev;
  }
  // Le site gère lui-même la position de lecture (remise en haut au changement de vue ou de jour).
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* ignoré */ }

  // Hauteur réelle de la barre du haut et de la bande des jours : sert aux positions collantes
  // et aux marges de défilement, pour qu'aucun titre ne reste caché derrière les barres.
  function syncBars() {
    const root = document.documentElement;
    const inner = $('.topbar__inner', topbar);
    if (inner && inner.offsetHeight) root.style.setProperty('--topbar-h', inner.offsetHeight + 'px');
    const bar = $('#daybar');
    if (bar && bar.offsetHeight) root.style.setProperty('--daybar-h', bar.offsetHeight + 'px');
  }
  function lockScroll(on) {
    const locked = document.body.classList.contains('is-locked');
    if (on) {
      if (locked) return;
      lockY = window.scrollY;
      document.body.style.top = '-' + lockY + 'px';
      document.body.classList.add('is-locked');
    } else {
      if (!locked) return;
      document.body.classList.remove('is-locked');
      document.body.style.top = '';
      jumpTo(lockY);
    }
  }

  /* ---------- 4. Images ---------- */
  function imgHTML(p, sizes, cls) {
    const alt = esc(p.nom + (p.soustitre ? ' — ' + p.soustitre : ''));
    if (!p.image) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="assets/img/' + p.image.fichierS + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="' + sizes + '" alt="' + alt + '" loading="lazy" decoding="async">';
  }
  function creditLine(p) {
    const c = p.credit || {};
    return 'Photo : <a href="' + esc(c.page) + '" target="_blank" rel="noopener">' + esc(c.auteur || 'Wikimedia Commons') + '</a> · ' + esc(c.licence || '') + ' · Wikimedia Commons';
  }
  // Photo supplementaire (data/photos.js) : mêmes formats WebP 800 / 1600 px, chargée en différé.
  function photoHTML(ph, sizes) {
    const alt = esc(ph.legende || 'Photo du voyage');
    return '<img src="assets/img/' + ph.fichierS + '" srcset="assets/img/' + ph.fichierS + ' 800w, assets/img/' + ph.fichier + ' 1600w" sizes="' + sizes + '" alt="' + alt + '" loading="lazy" decoding="async">';
  }
  function extraFigures(list, cls, sizes) {
    return '<div class="' + cls + '">' + list.map(ph =>
      '<figure class="' + cls + '__item">' + photoHTML(ph, sizes) +
      '<figcaption>' + creditLine(ph) + '</figcaption></figure>'
    ).join('') + '</div>';
  }
  function jourPhotos(n) {
    return (PHOTOS.jours && PHOTOS.jours[n]) || [];
  }
  function lieuPhotos(id) {
    return (PHOTOS.lieux && PHOTOS.lieux[id]) || [];
  }

  /* ---------- 5. Vues, adresses, historique ---------- */
  const VIEWS = ['accueil', 'carte', 'itineraire', 'galerie', 'pratique'];
  const PRATIQUE_TABS = ['reservations', 'checklist', 'bonus', 'contacts', 'credits'];
  const viewEls = {};
  VIEWS.forEach(v => { viewEls[v] = $('#view-' + v); });
  const footer = $('#footer');
  const topbar = $('#topbar');
  const menuBtn = $('#menuBtn');
  const menuOverlay = $('#menuOverlay');

  // Traduit le fragment d'URL en vue. Les anciennes ancres (#carte, #itineraire, #jour-12,
  // #etape-2, #checklist…) restent valables pour les liens déjà partagés.
  function resolve(hash) {
    const raw = String(hash || '').replace(/^#\/?/, '').replace(/\/+$/, '');
    const seg = raw.split('/').filter(Boolean);
    const first = (seg[0] || '').toLowerCase();
    let m;
    if (!first || first === 'accueil' || first === 'intro' || first === 'etapes') {
      return { view: 'accueil', route: 'accueil' };
    }
    if (first === 'carte') {
      const id = (seg[1] || '').toLowerCase();
      if (id && byId[id]) return { view: 'carte', route: 'carte/' + id, lieu: id };
      return { view: 'carte', route: 'carte' };
    }
    if (first === 'itineraire') return { view: 'itineraire', route: 'jour/1', day: 1 };
    m = /^(?:jours?[\/-]?|j)(\d{1,2})$/.exec(raw.toLowerCase());
    if (m && jourByN[Number(m[1])]) { const n = Number(m[1]); return { view: 'itineraire', route: 'jour/' + n, day: n }; }
    m = /^etape-?(\d)$/.exec(first);
    if (m && etapeByN[Number(m[1])]) { const n = etapeByN[Number(m[1])].jours[0]; return { view: 'itineraire', route: 'jour/' + n, day: n }; }
    if (first === 'galerie') return { view: 'galerie', route: 'galerie' };
    if (first === 'pratique') {
      const t = (seg[1] || '').toLowerCase();
      if (PRATIQUE_TABS.indexOf(t) > -1) return { view: 'pratique', route: 'pratique/' + t, tab: t };
      return { view: 'pratique', route: 'pratique/reservations', tab: 'reservations' };
    }
    if (PRATIQUE_TABS.indexOf(first) > -1) return { view: 'pratique', route: 'pratique/' + first, tab: first };
    return { view: 'accueil', route: 'accueil' };
  }

  // Va à une adresse interne : '#/jour/12', '#/carte/…', '#/galerie'…
  function navigate(hash, opts) {
    opts = opts || {};
    const res = resolve(hash);
    const target = '#/' + res.route;
    const same = location.hash === target;
    const st = opts.state || null;
    if (opts.replace) history.replaceState(st, '', target);
    else if (!same) history.pushState(st, '', target);
    applyRoute();
    if (same && !opts.replace) jumpTo(0); // re-clic sur l'adresse courante : retour en haut de la vue
  }

  /* ---------- 6. Menu mobile + barre supérieure ---------- */
  let menuReturnFocus = null;
  function closeMenuOnly() {
    if (menuOverlay.hidden) return;
    menuOverlay.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
    if (topbar) topbar.classList.remove('is-menu-open');
    lockScroll(false);
    const back = menuReturnFocus && document.contains(menuReturnFocus) ? menuReturnFocus : menuBtn;
    menuReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
    setTopbarSolid();
  }
  function setMenu(open) {
    if (open) {
      menuOverlay.hidden = false;
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.textContent = 'Fermer';
      if (topbar) { topbar.classList.add('is-menu-open'); topbar.classList.add('is-solid'); }
      menuReturnFocus = document.activeElement;
      lockScroll(true);
      // Une entrée d'historique pour que le bouton retour du téléphone referme le menu.
      history.pushState({ m: 1 }, '', location.href);
      const first = $('a', menuOverlay);
      if (first) first.focus({ preventScroll: true });
    } else if (history.state && history.state.m) {
      history.back(); // la fermeture passe par l'historique : le retour suivant ne rouvre rien
    } else {
      closeMenuOnly();
    }
  }
  menuBtn.addEventListener('click', () => setMenu(menuOverlay.hidden));

  function setTopbarSolid() {
    if (!topbar) return;
    const hero = $('#accueil');
    const threshold = state.view === 'accueil' && hero ? Math.max(120, hero.offsetHeight - 70) : 0;
    topbar.classList.toggle('is-solid', !menuOverlay.hidden || state.view !== 'accueil' || window.scrollY > threshold);
  }
  window.addEventListener('scroll', () => { if (menuOverlay.hidden) setTopbarSolid(); }, { passive: true });

  // Liens internes « #/… » : navigation sans rechargement, l'adresse reste partageable
  // et l'historique (bouton retour du téléphone) fonctionne.
  document.addEventListener('click', ev => {
    const a = ev.target.closest ? ev.target.closest('a[href^="#/"]') : null;
    if (!a || a.target === '_blank') return;
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    navigate(a.getAttribute('href'));
  });
  window.addEventListener('popstate', () => {
    if (!dayPanel.hidden) closeDayPanelOnly({ focus: true });
    applyRoute();
  });
  window.addEventListener('hashchange', () => applyRoute());

  // Marque le lien de la vue en cours (barre du haut, menu, onglets).
  function updateNav(view, tab) {
    $$('[data-nav]').forEach(a => {
      if (a.dataset.nav === view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    $$('#pratiqueTabs a').forEach(a => {
      if (view === 'pratique' && a.dataset.tab === tab) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const titles = {
      accueil: 'Patagonie en truck camper — Carnet de route, 19 jours de Santiago à Punta Arenas',
      carte: 'Carte interactive — Patagonie en truck camper',
      itineraire: 'Itinéraire jour par jour — Patagonie en truck camper',
      galerie: 'Galerie photos — Patagonie en truck camper',
      pratique: 'Pratique — Patagonie en truck camper'
    };
    document.title = titles[view] || titles.accueil;
  }

  /* ---------- 7. Aiguillage : affiche la vue demandée par l'adresse ---------- */
  function applyRoute() {
    const res = resolve(location.hash);
    const target = '#/' + res.route;
    if (location.hash !== target) history.replaceState(history.state && history.state.f ? { f: 1 } : null, '', target);
    if (!menuOverlay.hidden) closeMenuOnly();
    if (!lightbox.hidden) lbClose(true);
    if (!dayPanel.hidden) closeDayPanelOnly({ focus: false });

    const changedView = state.view !== res.view;
    const changedRoute = currentRoute !== res.route;
    state.view = res.view;
    currentRoute = res.route;

    VIEWS.forEach(v => { if (viewEls[v]) viewEls[v].hidden = v !== res.view; });
    if (footer) footer.hidden = res.view !== 'accueil';
    document.body.dataset.view = res.view;
    updateNav(res.view, res.tab);
    setTopbarSolid();
    if (changedView) jumpTo(0);

    if (res.view === 'carte') {
      showCarte(res.lieu);
    } else {
      if (state.place) closeFicheSilent({ noFocus: true });
      if (res.view === 'itineraire') showJour(res.day, { smooth: !changedView });
      else if (res.view === 'pratique') showPratique(res.tab);
    }
    syncBars();
  }

  /* ---------- 8. Apparitions au scroll (accueil) ---------- */
  let revealObs = null;
  if ('IntersectionObserver' in window && !reduceMotion) {
    revealObs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revealObs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
  }
  function observeReveals(root) {
    $$('[data-reveal]', root || document).forEach((el, i) => {
      if (el.dataset.revealDone) return;
      el.dataset.revealDone = '1';
      if (!revealObs) { el.classList.add('is-in'); return; }
      if (!el.style.getPropertyValue('--d') && el.closest('.etapes, .chiffres')) el.style.setProperty('--d', (i % 4) * 0.08 + 's');
      revealObs.observe(el);
    });
  }

  /* ---------- 9. Accueil : crédit photo, chiffres, étapes, les 19 jours ---------- */
  if (HERO) {
    const hc = $('#heroCredit');
    if (hc) hc.innerHTML = esc(HERO.legende) + ' — <a href="' + esc(HERO.credit.page) + '" target="_blank" rel="noopener">' + esc(HERO.credit.auteur) + '</a>, ' + esc(HERO.credit.licence);
  }
  $('#statLieux').textContent = LIEUX.length;
  $('#statBivouacs').textContent = LIEUX.filter(p => p.cat.indexOf('bivouac') > -1).length;

  // Chaque étape mène directement à son premier jour dans l'Itinéraire.
  $('#etapes').innerHTML = ETAPES.map(e => {
    const p = byId[e.image];
    const j1 = e.jours[0], j2 = e.jours[e.jours.length - 1];
    return '<a class="etape-card" href="#/jour/' + j1 + '" data-reveal aria-label="Étape ' + ROMAIN[e.id] + ' : ' + esc(e.titre) + ' — lire à partir du jour ' + j1 + '">' +
      '<div class="etape-card__fig"><img src="assets/img/' + p.image.fichierS + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:900px) 96px, 30vw" alt="' + esc(p.nom) + '" loading="lazy" decoding="async"></div>' +
      '<p class="etape-card__dates">Étape ' + ROMAIN[e.id] + ' · ' + esc(e.dates) + ' · ' + e.jours.length + ' jours</p>' +
      '<h3>' + esc(e.titre) + '</h3>' +
      '<span class="etape-card__link">Jours ' + j1 + ' à ' + j2 + '</span>' +
      '</a>';
  }).join('');

  /* ---------- 10. Itinéraire : un seul jour affiché à la fois ---------- */
  const jourView = $('#jourView');
  const dayPick = $('#dayPick');
  const dayPanel = $('#dayPanel');
  const dayPanelBody = $('#dayPanelBody');
  const dayPanelClose = $('#dayPanelClose');

  function lieuChip(id) {
    const p = byId[id];
    if (!p) return '';
    return '<button type="button" class="pchip' + (isBonus(p) ? ' pchip--bonus' : '') + '" style="--c:' + catColor(p) + '" data-lieu="' + id + '"><span class="pchip__dot"></span>' + esc(p.nom) + '</button>';
  }
  function seg(cls, label, meta, body) {
    return '<details class="seg' + (cls ? ' seg--' + cls : '') + '"><summary><span class="seg__t">' + label + '</span>' + (meta ? '<span class="seg__c">' + meta + '</span>' : '') + '</summary><div class="seg__body">' + body + '</div></details>';
  }
  // Étape du jour : une seule petite ligne repliable, sous le titre du jour.
  function etapeLineHTML(e) {
    return '<details class="etape-line" style="--ec:' + EC[e.id] + '">' +
      '<summary><span class="etape-line__lab">Étape ' + ROMAIN[e.id] + '</span><span class="etape-line__t">' + esc(e.titre) + '</span></summary>' +
      '<div class="etape-line__body"><p class="etape-meta">' + esc(e.dates) + ' · ' + e.jours.length + ' jours · J' + e.jours[0] + ' à J' + e.jours[e.jours.length - 1] + '</p><p>' + esc(e.resume) + '</p></div>' +
      '</details>';
  }
  function jourHTML(j) {
    const p = byId[j.image];
    const e = etapeByN[j.etape];
    const d = j.deplacement;
    let next;
    if (d) {
      next = '<div class="jour__next"><span>Ensuite</span><b>' + esc(d.vers) + '</b>' + fmt(d.km) + ' km · ' + esc(d.temps) + (d.detail ? ' <em>— ' + esc(d.detail) + '</em>' : '') + '</div>';
    } else {
      next = '<div class="jour__next jour__next--fin"><span>Fin du voyage</span><b>Punta Arenas</b> <em>restitution du truck camper et vol retour</em></div>';
    }
    let segs = '';
    const block = (cls, titre, body) => '<div class="dayblock dayblock--' + cls + '"><h3 class="dayblock__h">' + titre + '</h3>' + body + '</div>';
    if ((j.activites || []).length) {
      segs += block('prog', 'Au programme', '<ul class="prog">' + j.activites.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul>');
    }
    if (j.alerte) segs += block('alerte', 'À la douane', '<p>' + esc(j.alerte) + '</p>');
    if (j.bonus) segs += block('bonus', 'Bonus optionnel', '<p>' + esc(j.bonus) + '</p>');
    if (j.option) segs += block('option', 'Option « si souhaité »', '<p>' + esc(j.option) + '</p>');
    if (j.bivouac) segs += block('bivouac', 'Nuit · bivouac', '<p>' + esc(j.bivouac) + '</p>');

    // Photos en plus du jour : une petite rangée sous la photo principale, crédits sous chaque image.
    const ex = jourPhotos(j.n);
    const gal = ex.length ? extraFigures(ex, 'jour__gal', '(max-width:760px) 46vw, 380px') : '';
    // Flèches du bas : seuls changements de jour depuis le contenu (avec le sélecteur du haut).
    const nav = '<nav class="journav" aria-label="Changer de jour">' +
      (j.n > 1 ? '<button type="button" class="journav__btn" data-goto="' + (j.n - 1) + '" aria-label="Jour précédent : Jour ' + (j.n - 1) + '"><span class="journav__dir" aria-hidden="true">←</span><span class="journav__txt"><small>Jour précédent</small><b>Jour ' + (j.n - 1) + '</b></span></button>' : '') +
      (j.n < JOURS.length ? '<button type="button" class="journav__btn journav__btn--next" data-goto="' + (j.n + 1) + '" aria-label="Jour suivant : Jour ' + (j.n + 1) + '"><span class="journav__txt"><small>Jour suivant</small><b>Jour ' + (j.n + 1) + '</b></span><span class="journav__dir" aria-hidden="true">→</span></button>' : '') +
      '</nav>';

    return '<article class="jour" id="jour-' + j.n + '" data-jour="' + j.n + '" style="--ec:' + EC[j.etape] + '">' +
        '<div class="jour__rail">' +
          '<span class="jour__num"><small>Jour</small>' + pad(j.n) + '</span>' +
          '<span class="jour__date">' + esc(j.date) + ' ' + esc(j.dateLong.split(' ').slice(-1)[0]) + '</span>' +
        '</div>' +
        '<div class="jour__body">' +
          '<h2 class="jour__titre">' + esc(j.titre) + '</h2>' +
          etapeLineHTML(e) +
          (p && p.image ? '<figure class="jour__fig">' + imgHTML(p, '(max-width:760px) 100vw, 780px') + '<figcaption>' + esc(p.nom) + ' — ' + creditLine(p) + '</figcaption></figure>' : '') +
          gal +
          '<p class="jour__texte">' + esc(j.texte) + '</p>' +
          '<div class="jour__lieux"><span class="jour__lieux-label">Lieux du jour</span>' + j.lieux.map(id => lieuChip(id)).join('') + '</div>' +
          '<div class="jour__segs">' + segs + '</div>' +
          next +
          nav +
        '</div>' +
      '</article>';
  }
  function renderJour(n) {
    jourView.innerHTML = jourHTML(jourByN[n]);
  }
  // Centre une puce dans sa bande, horizontalement seulement (le défilement vertical de la page ne bouge pas).
  function centerChip(strip, chip, smooth) {
    if (!strip || !chip) return;
    const sr = strip.getBoundingClientRect(), cr = chip.getBoundingClientRect();
    if (!sr.width) return;
    const target = strip.scrollLeft + (cr.left - sr.left) - (strip.clientWidth - cr.width) / 2;
    const left = Math.max(0, Math.min(strip.scrollWidth - strip.clientWidth, target));
    if (strip.scrollTo) strip.scrollTo({ left: left, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
    else strip.scrollLeft = left;
  }
  // Dégradé aux bords : signale qu'il reste des puces à faire défiler de ce côté.
  function updateStripHint(strip) {
    if (!strip) return;
    const max = strip.scrollWidth - strip.clientWidth;
    strip.classList.toggle('can-left', max > 2 && strip.scrollLeft > 2);
    strip.classList.toggle('can-right', max > 2 && strip.scrollLeft < max - 2);
  }
  function showJour(n) {
    if (!jourByN[n]) n = 1;
    const changed = state.jour !== n;
    if (changed) {
      state.jour = n;
      renderJour(n);
      jumpTo(0);
      if (map) highlightDay(n);
    }
    // Le bouton collant montre en permanence le jour lu : numéro, date et étape.
    const j = jourByN[n], e = etapeByN[j.etape];
    $('#dayPickNum', dayPick).textContent = 'Jour ' + n;
    $('#dayPickDate', dayPick).textContent = j.date;
    $('#dayPickEtape', dayPick).textContent = 'Étape ' + ROMAIN[e.id];
    dayPick.style.setProperty('--ec', EC[j.etape]);
    dayPick.setAttribute('aria-label', 'Changer de jour — Jour ' + n + ', ' + j.date + ', étape ' + ROMAIN[e.id]);
    syncBars();
  }

  // Sélecteur de jour : les 19 jours groupés par étape, tous visibles sans défilement.
  // Une case = un jour (numéro, date, lieu) ; la case du jour lu est marquée.
  function placeCourte(j) {
    const parts = String(j.titre).split('→');
    if (parts.length > 1) return parts[parts.length - 1].trim();
    const bits = String(j.titre).split(' : ');
    if (bits.length > 1) return bits[bits.length - 1].trim();
    return j.titre;
  }
  dayPanelBody.innerHTML = ETAPES.map(e =>
    '<section class="daygroup" style="--ec:' + EC[e.id] + '" aria-label="Étape ' + ROMAIN[e.id] + '">' +
      '<h3 class="daygroup__h">Étape ' + ROMAIN[e.id] + ' <span>· ' + esc(e.dates) + '</span></h3>' +
      '<div class="daytiles">' +
        e.jours.map(n => {
          const j = jourByN[n];
          return '<button type="button" class="daytile" data-jour="' + n + '" title="' + esc(j.dateLong + ' — ' + j.titre) + '" aria-label="Jour ' + n + ', ' + esc(j.date) + ', ' + esc(j.titre) + '">' +
            '<span class="daytile__n"><small>J</small>' + n + '</span>' +
            '<span class="daytile__d">' + esc(j.date) + '</span>' +
            '<span class="daytile__t">' + esc(placeCourte(j)) + '</span></button>';
        }).join('') +
      '</div></section>'
  ).join('');

  let panelReturnFocus = null;
  function openDayPanel() {
    if (!dayPanel.hidden) return;
    panelReturnFocus = dayPick;
    $$('.daytile', dayPanelBody).forEach(t => {
      if (Number(t.dataset.jour) === state.jour) t.setAttribute('aria-current', 'day'); else t.removeAttribute('aria-current');
    });
    dayPick.setAttribute('aria-expanded', 'true');
    dayPanel.hidden = false;
    lockScroll(true);
    // Une entrée d'historique pour que le bouton retour du téléphone referme le panneau.
    history.pushState({ dp: 1 }, '', location.href);
    const cur = $('.daytile[aria-current="day"]', dayPanelBody) || $('.daytile', dayPanelBody);
    if (cur) cur.focus({ preventScroll: true });
  }
  // Referme le panneau sans toucher à l'historique (fermeture par Échap, croix, fond ou choix).
  function closeDayPanelOnly(opts) {
    if (dayPanel.hidden) return;
    dayPanel.hidden = true;
    dayPick.setAttribute('aria-expanded', 'false');
    lockScroll(false);
    const back = opts && opts.focus && panelReturnFocus && document.contains(panelReturnFocus) ? panelReturnFocus : null;
    panelReturnFocus = null;
    if (back) back.focus({ preventScroll: true });
  }
  // Fermeture demandée par l'utilisateur : passe par l'historique, pour que le retour suivant ne rouvre rien.
  function closeDayPanel() {
    if (dayPanel.hidden) return;
    if (history.state && history.state.dp) history.back();
    else closeDayPanelOnly({ focus: true });
  }
  // Choix d'un jour : l'entrée du panneau devient l'adresse du jour choisi.
  function pickJour(n) {
    if (!jourByN[n]) return;
    const target = '#/jour/' + n;
    const same = state.view === 'itineraire' && state.jour === n && location.hash === target;
    const fromPanel = !!(history.state && history.state.dp);
    closeDayPanelOnly({ focus: false });
    if (fromPanel) history.replaceState(null, '', target);
    else if (location.hash !== target) history.pushState(null, '', target);
    applyRoute();
    if (same) jumpTo(0);
    dayPick.focus({ preventScroll: true });
  }
  dayPick.addEventListener('click', openDayPanel);
  dayPanelClose.addEventListener('click', closeDayPanel);
  dayPanel.addEventListener('click', ev => { if (ev.target === dayPanel) closeDayPanel(); });
  dayPanelBody.addEventListener('click', ev => {
    const t = ev.target.closest('.daytile');
    if (t) pickJour(Number(t.dataset.jour));
  });
  // Puce de lieu d'un jour : ouvre la Carte sur la fiche du lieu (le jour lu est présélectionné).
  // Flèches du bas : jour précédent / jour suivant.
  jourView.addEventListener('click', ev => {
    const arrow = ev.target.closest('.journav__btn[data-goto]');
    if (arrow) { pickJour(Number(arrow.dataset.goto)); return; }
    const chip = ev.target.closest('.pchip[data-lieu]');
    if (!chip) return;
    state.day = state.jour || 'all';
    navigate('carte/' + chip.dataset.lieu, { state: { f: 1 } });
  });

  /* ---------- 11. Carte ---------- */
  const mapEl = $('#map');
  const mapbox = $('#mapbox');
  const fiche = $('#fiche');
  let map = null, markers = {}, legs = [], homeBounds = null, lastFocused = null;

  function initMap() {
    map = L.map(mapEl, { zoomControl: false, scrollWheelZoom: false, dragging: !isTouch(), tap: true, minZoom: 4, maxZoom: 16, zoomSnap: 1, worldCopyJump: false });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    // Fond libre et sans clé : OpenStreetMap, adouci par CSS pour rester éditorial.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19
    }).addTo(map);

    // Tracé indicatif : halo + ligne, colorés par étape ; pointillés pour bateau et marche.
    TRACE.forEach(leg => {
      if (!leg.coords || leg.coords.length < 2) return;
      const isRoute = leg.type === 'route';
      const style = isRoute
        ? { color: EC[leg.etape], weight: 3.2, opacity: 0.92, lineCap: 'round', lineJoin: 'round' }
        : leg.type === 'boat'
          ? { color: EC[leg.etape], weight: 2.8, opacity: 0.95, dashArray: '1 7', lineCap: 'round' }
          : { color: '#a8542b', weight: 2.6, opacity: 0.95, dashArray: '3 7', lineCap: 'round' };
      let halo = null;
      if (isRoute) {
        halo = L.polyline(leg.coords, { color: '#ffffff', weight: 7, opacity: 0.55, lineCap: 'round', lineJoin: 'round', interactive: false }).addTo(map);
      }
      const line = L.polyline(leg.coords, Object.assign({ interactive: false }, style)).addTo(map);
      legs.push({ leg, line, halo, base: style, order: legs.length });
    });

    // Marqueurs
    LIEUX.forEach(p => {
      const cat = CATS[primaryCat(p)] || CATS.site;
      const bonus = isBonus(p);
      // Zone tactile de 44 px autour d'une pastille de 30 px.
      const size = 44;
      const icon = L.divIcon({
        className: 'mk' + (bonus ? ' mk--bonus' : ''),
        html: '<span class="mk__pin" style="--c:' + (bonus ? '#9a6512' : cat.color) + '">' + cat.icon + '</span>',
        iconSize: [size, size], iconAnchor: [size / 2, size / 2]
      });
      const m = L.marker([p.lat, p.lng], { icon, title: p.nom, alt: p.nom, keyboard: true, riseOnHover: true });
      // Un marqueur ouvre la fiche : adresse #/carte/<lieu>, le retour du téléphone referme la fiche.
      m.on('click', () => navigate('carte/' + p.id, { state: { f: 1 } }));
      m.addTo(map);
      markers[p.id] = { marker: m, place: p };
    });

    homeBounds = L.latLngBounds(LIEUX.map(p => [p.lat, p.lng]));
    map.fitBounds(homeBounds, { padding: [40, 40] });
    if (isMobile()) map.setZoom(Math.max(map.getZoom() - 1, 4));
    state.mapReady = true;

    // Molette : activée après un clic sur la carte, désactivée quand on la quitte.
    map.on('click focus', () => map.scrollWheelZoom.enable());
    mapEl.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
    mapEl.addEventListener('blur', () => map.scrollWheelZoom.disable(), true);
  }

  // La carte (Leaflet, les tuiles et les 63 marqueurs) ne se charge qu'à l'ouverture de
  // la vue Carte : rien de tout cela ne pèse sur l'accueil ni sur les autres vues.
  let mapStarted = false, mapLoading = false;
  function ensureMap() {
    if (mapStarted || mapLoading) return;
    if (typeof L === 'undefined') {
      mapLoading = true;
      const s = document.createElement('script');
      s.src = 'vendor/leaflet/leaflet.js';
      s.onload = () => { mapLoading = false; ensureMap(); };
      s.onerror = () => { mapLoading = false; mapEl.innerHTML = '<p style="padding:24px">La carte n\'a pas pu être chargée.</p>'; };
      document.head.appendChild(s);
      return;
    }
    mapStarted = true;
    initMap();
    highlightDay(state.day);
    if (state.place && byId[state.place]) flyToPlace(byId[state.place], 11.5);
    else if (state.day !== 'all' && jourByN[state.day]) fitPlaces(jourByN[state.day].lieux);
  }

  const stripDays = $('#stripDays');
  stripDays.innerHTML = JOURS.map(j => '<button type="button" class="chip chip--jour" data-jour="' + j.n + '" data-etape="' + j.etape + '" title="' + esc(j.dateLong + ' — ' + j.titre) + '" aria-label="Jour ' + j.n + ' : ' + esc(j.titre) + '">J' + j.n + '</button>').join('');

  // Légende : un simple repère de lecture (couleur et pictogramme de chaque catégorie), sans filtre.
  const legendList = $('#legendList');
  legendList.innerHTML = CAT_ORDER.map(k => {
    const c = CATS[k];
    return '<li class="lg"><span class="lg__dot" style="--c:' + c.color + '">' + c.icon + '</span>' + esc(c.label) + '</li>';
  }).join('');

  // L'élément DOM d'un marqueur n'existe qu'une fois la vue de la carte définie :
  // on le récupère à chaque fois via marker.getElement().
  const markerEl = id => { const m = markers[id]; return m ? m.marker.getElement() : null; };

  function padBounds() {
    return isMobile() ? { paddingTopLeft: [24, 84], paddingBottomRight: [24, 24] } : { paddingTopLeft: [48, 96], paddingBottomRight: [48, 48] };
  }
  function fitHome(animate) {
    if (!map) return;
    map.flyToBounds(homeBounds, Object.assign({ animate: animate !== false && !reduceMotion, duration: 0.9 }, padBounds()));
  }
  function fitPlaces(ids) {
    if (!map || !ids.length) return;
    if (ids.length === 1) {
      const p = byId[ids[0]];
      flyToPlace(p, 11);
      return;
    }
    const b = L.latLngBounds(ids.map(id => [byId[id].lat, byId[id].lng]));
    map.flyToBounds(b, Object.assign({ animate: !reduceMotion, duration: 0.9, maxZoom: 11 }, padBounds()));
  }

  // Met en évidence un jour (pastilles, marqueurs, tracé) sans déplacer la carte.
  function highlightDay(n) {
    state.day = n;
    const num = n === 'all' ? 'all' : Number(n);
    $$('.chip--jour', stripDays).forEach(c => c.classList.toggle('is-active', num !== 'all' && Number(c.dataset.jour) === num));
    $$('.chip--all').forEach(c => c.classList.toggle('is-active', num === 'all'));
    // Amène la pastille du jour actif au centre de la bande défilante.
    centerChip(stripDays, num === 'all' ? null : $('.chip--jour.is-active', stripDays), true);
    updateStripHint(stripDays);
    const ids = num === 'all' ? null : (jourByN[num] ? jourByN[num].lieux : []);
    LIEUX.forEach(p => {
      const el = markerEl(p.id);
      if (!el) return;
      el.classList.toggle('is-dim', !!ids && ids.indexOf(p.id) === -1);
      el.classList.toggle('is-active', state.place === p.id);
    });
    legs.forEach(o => {
      const on = !ids || ids.indexOf(o.leg.jour) > -1;
      const st = Object.assign({}, o.base);
      if (!on) { st.opacity = 0.12; if (o.halo) o.halo.setStyle({ opacity: 0.12 }); }
      else if (ids) { st.opacity = 1; st.weight = o.base.weight + 1.4; if (o.halo) o.halo.setStyle({ opacity: 0.8 }); }
      else if (o.halo) o.halo.setStyle({ opacity: 0.55 });
      o.line.setStyle(st);
      if (on) o.line.bringToFront();
    });
  }

  function selectDay(n, opts) {
    opts = opts || {};
    const num = n === 'all' ? 'all' : Number(n);
    if (state.place && opts.closeCard !== false) closeFicheSilent();
    ensureMap();
    highlightDay(num);
    if (!map) return;
    if (num === 'all') fitHome();
    else if (jourByN[num]) fitPlaces(jourByN[num].lieux);
  }

  // Clic sur une pastille de jour ou sur "Tout le voyage" (qui recentre aussi la carte).
  mapbox.addEventListener('click', ev => {
    const chip = ev.target.closest('.chip');
    if (chip) selectDay(chip.dataset.jour);
  });

  // Légende : simple repli sur téléphone.
  const legend = $('#legend'), legendToggle = $('#legendToggle');
  if (isMobile()) { legendToggle.setAttribute('aria-expanded', 'false'); legend.dataset.open = 'false'; }
  legendToggle.addEventListener('click', () => {
    const open = legendToggle.getAttribute('aria-expanded') !== 'true';
    legendToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    legend.dataset.open = open ? 'true' : 'false';
  });

  // Vue Carte : sans lieu dans l'adresse, on montre le voyage entier ;
  // avec un lieu (#/carte/<lieu>), sa fiche s'ouvre.
  function showCarte(lieu) {
    ensureMap();
    if (lieu) {
      if (state.place !== lieu) openPlace(lieu, { fromRoute: true });
      return;
    }
    if (state.place) closeFicheSilent({ noFocus: true });
    if (state.day !== 'all') selectDay('all');
    else if (map && state.mapReady) highlightDay('all');
  }

  /* ---------- 12. Fiche lieu ---------- */
  function flyToPlace(p, zoom) {
    if (!map) return;
    const z = Math.round(Math.min(Math.max(zoom || 12, 10), 14));
    const pt = map.project([p.lat, p.lng], z);
    if (!isMobile()) pt.x += 200; // laisse la place au panneau latéral
    const target = map.unproject(pt, z);
    map.flyTo(target, z, { animate: !reduceMotion, duration: 0.85 });
  }

  function wikiInner(p) {
    if (!p.wiki) return '<p class="fiche__foot">Aucun article vérifié correspondant à ce lieu sur Wikipédia (francophone ou hispanophone).</p>';
    const w = p.wiki;
    const langName = w.langue === 'fr' ? 'Wikipédia francophone' : 'Wikipédia hispanophone';
    return '<div class="fiche__wiki">' +
      '<p>' + esc(w.extrait) + '</p>' +
      '<a href="' + esc(w.url) + '" target="_blank" rel="noopener">Lire l\'article « ' + esc(w.titre) + ' » ↗</a>' +
      '<small>Extrait de l\'article « ' + esc(w.titre) + ' » sur ' + esc(langName) + ', sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>.' + (w.coordDist != null ? ' Article vérifié par ses coordonnées (à ' + String(w.coordDist).replace('.', ',') + ' km du lieu).' : '') + '</small>' +
      '</div>';
  }

  function coordText(p) {
    const f = v => v.toFixed(4).replace('.', ',');
    return f(p.lat) + ' ; ' + f(p.lng);
  }
  function coordSourceNote(p) {
    if (!p.coordSrc) return '';
    const src = { osm: 'OpenStreetMap', wikidata: 'Wikidata', wikipedia: 'l\'article Wikipédia du parc' }[p.coordSrc] || p.coordSrc;
    return 'Coordonnées absentes du roadbook : position ' + (p.approx ? 'indicative ' : '') + 'reprise de ' + src + '.';
  }

  function renderFiche(p) {
    // Catégories du lieu : une seule ligne de texte, sans pastilles.
    const catBits = [];
    (p.cat || []).forEach(k => { if (CATS[k]) catBits.push('<span><i style="background:' + CATS[k].color + '"></i>' + esc(CATS[k].label) + '</span>'); });
    if (p.bonus) catBits.push('<span class="fiche__cat-bonus">Bonus optionnel</span>');
    if (p.option) catBits.push('<span class="fiche__cat-bonus">Option « si souhaité »</span>');
    const c = p.credit || {};
    // Aucun lien vers un jour depuis la fiche : photos en plus du lieu, puis le résumé.
    const exPhotos = lieuPhotos(p.id);
    const srcNote = coordSourceNote(p);
    const faits = (p.faits || []);
    const hasWiki = !!p.wiki;

    fiche.innerHTML =
      '<div class="fiche__hero">' +
        (p.image ? '<img src="assets/img/' + p.image.fichier + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:900px) 100vw, 430px" alt="' + esc(p.nom) + '" decoding="async">' : '') +
        '<button type="button" class="fiche__close" aria-label="Fermer la fiche">×</button>' +
        '<p class="fiche__credit">' + creditLine(p) + '</p>' +
      '</div>' +
      '<div class="fiche__body">' +
        '<p class="fiche__cat">' + catBits.join('') + '</p>' +
        '<h3>' + esc(p.nom) + '</h3>' +
        (p.soustitre ? '<p class="fiche__sub">' + esc(p.soustitre) + '</p>' : '') +
        '<dl class="fiche__facts">' +
          '<dt>Coordonnées</dt><dd>' + coordText(p) + '</dd>' +
          '<dt>Région</dt><dd>' + esc(p.region) + '</dd>' +
          '<dt>Pays</dt><dd>' + esc(p.pays) + '</dd>' +
        '</dl>' +
        '<p class="fiche__resume">' + esc(p.resume) + '</p>' +
        (exPhotos.length ? extraFigures(exPhotos, 'fiche__gal', '(max-width:900px) 44vw, 190px') : '') +
        (faits.length ? seg('faits', 'Particularités', '', '<ul class="fiche__list">' + faits.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>') : '') +
        seg('wiki', 'Wikipédia', '', wikiInner(p)) +
        '<p class="fiche__foot">Photo : <a href="' + esc(c.page) + '" target="_blank" rel="noopener">Wikimedia Commons</a> — ' + esc(c.auteur || '') + ', ' + esc(c.licence || '') + '.' + (srcNote ? ' ' + esc(srcNote) : '') + '</p>' +
      '</div>';
    fiche.dataset.lieu = p.id;
    fiche.scrollTop = 0;
  }

  function openPlace(id, opts) {
    opts = opts || {};
    const p = byId[id];
    if (!p) return;
    ensureMap();
    lastFocused = document.activeElement;
    state.place = id;
    renderFiche(p);
    fiche.classList.add('is-open');
    fiche.setAttribute('aria-hidden', 'false');
    mapbox.classList.add('has-fiche');
    if (isMobile()) lockScroll(true);

    // Jour associé : celui en cours s'il contient le lieu, sinon le premier jour du lieu.
    let day = p.jours[0];
    if (state.day !== 'all' && p.jours.indexOf(Number(state.day)) > -1) day = Number(state.day);
    highlightDay(day);
    if (map) flyToPlace(p, Math.max(map.getZoom(), 11.5));
    if (!opts.noFocus) {
      const closeBtn = $('.fiche__close', fiche);
      if (closeBtn) window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 60);
    }
  }

  // Ferme la fiche sans toucher à l'historique (changement de vue).
  function closeFicheSilent(opts) {
    if (!state.place) return;
    state.place = null;
    fiche.classList.remove('is-open');
    fiche.setAttribute('aria-hidden', 'true');
    mapbox.classList.remove('has-fiche');
    lockScroll(false);
    if (map) LIEUX.forEach(p => { const el = markerEl(p.id); if (el) el.classList.remove('is-active'); });
    if (!(opts && opts.noFocus) && lastFocused && document.contains(lastFocused) && !isMobile()) lastFocused.focus({ preventScroll: true });
  }

  // Fermeture demandée par l'utilisateur (croix, Échap) : on revient à l'adresse de la carte.
  function closeFiche() {
    if (!state.place) return;
    if (history.state && history.state.f) { history.back(); return; } // l'entrée précédente est #/carte
    navigate('carte', { replace: true });
  }

  fiche.addEventListener('click', ev => {
    if (ev.target.closest('.fiche__close')) closeFiche();
  });

  /* ---------- 13. Galerie + visionneuse ---------- */
  const PATTERN = ['big', 'tall', '', 'wide', '', 'tall', '', 'wide', 'tall', 'big', '', '', 'wide', 'tall', '', 'big', '', 'tall'];
  // Une entrée "id" = photo principale du lieu ; "id#k" = k-ième photo supplémentaire (data/photos.js).
  const galItems = GALERIE.map(key => {
    const parts = String(key).split('#');
    const p = byId[parts[0]];
    if (!p) return null;
    if (!parts[1]) return p;
    const ph = lieuPhotos(p.id)[Number(parts[1]) - 1];
    if (!ph) return null;
    return { nom: p.nom, soustitre: ph.legende || p.soustitre, credit: ph.credit, image: { fichier: ph.fichier, fichierS: ph.fichierS } };
  }).filter(Boolean);
  $('#mosaic').innerHTML = galItems.map((p, i) =>
    '<button type="button" class="mosaic__item ' + (PATTERN[i % PATTERN.length] || '') + '" data-gal="' + i + '" aria-label="Agrandir la photo : ' + esc(p.nom) + '">' +
      '<img src="assets/img/' + p.image.fichierS + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:760px) 33vw, 25vw" alt="' + esc(p.nom + ' — ' + (p.soustitre || '')) + '" loading="lazy" decoding="async">' +
      '<span class="mosaic__plus" aria-hidden="true">+</span>' +
      '<span class="mosaic__cap"><strong>' + esc(p.nom) + '</strong><span>' + esc(p.soustitre || '') + ' · ' + esc((p.credit || {}).auteur || '') + '</span></span>' +
    '</button>'
  ).join('');

  const lightbox = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
  let galIndex = 0, lbReturn = null;
  function lbShow(i) {
    galIndex = (i + galItems.length) % galItems.length;
    const p = galItems[galIndex];
    const c = p.credit || {};
    const base = 'assets/img/';
    lbImg.srcset = base + p.image.fichierS + ' 800w, ' + base + p.image.fichier + ' 1600w';
    lbImg.sizes = '100vw';
    lbImg.src = base + p.image.fichier;
    lbImg.alt = p.nom + ' — ' + (p.soustitre || '');
    lbCap.innerHTML = '<strong>' + esc(p.nom) + '</strong>' + esc(p.soustitre || '') + '<br>Photo : <a href="' + esc(c.page) + '" target="_blank" rel="noopener">' + esc(c.auteur || '') + '</a>, ' + esc(c.licence || '') + ' · Wikimedia Commons';
    lbCount.textContent = (galIndex + 1) + ' / ' + galItems.length;
  }
  function lbOpen(i) {
    lbReturn = document.activeElement;
    lbShow(i);
    lightbox.hidden = false;
    lockScroll(true);
    $('#lbClose').focus();
  }
  function lbClose(silent) {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lockScroll(false);
    lbImg.removeAttribute('srcset');
    lbImg.src = '';
    if (!silent && lbReturn && document.contains(lbReturn) && lbReturn.offsetParent !== null) lbReturn.focus();
  }
  $('#mosaic').addEventListener('click', ev => {
    const btn = ev.target.closest('.mosaic__item');
    if (btn) lbOpen(Number(btn.dataset.gal));
  });
  $('#lbClose').addEventListener('click', () => lbClose());
  $('#lbPrev').addEventListener('click', () => lbShow(galIndex - 1));
  $('#lbNext').addEventListener('click', () => lbShow(galIndex + 1));
  let lbSwipeAt = 0;
  lightbox.addEventListener('click', ev => {
    if (ev.target === lightbox && Date.now() - lbSwipeAt > 400) lbClose();
  });

  // Gestes tactiles dans la visionneuse : glisser à gauche/droite change de photo,
  // glisser vers le bas ferme.
  let lbTouch = null;
  lightbox.addEventListener('touchstart', ev => {
    if (ev.touches.length !== 1 || ev.target.closest('a, button')) { lbTouch = null; return; }
    lbTouch = { x: ev.touches[0].clientX, y: ev.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  lightbox.addEventListener('touchend', ev => {
    if (!lbTouch || !ev.changedTouches || !ev.changedTouches.length) return;
    const t = ev.changedTouches[0];
    const dx = t.clientX - lbTouch.x, dy = t.clientY - lbTouch.y, dt = Date.now() - lbTouch.t;
    lbTouch = null;
    if (dt > 1200) return;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) { lbSwipeAt = Date.now(); lbShow(galIndex + (dx < 0 ? 1 : -1)); return; }
    if (dy > 80 && Math.abs(dy) > Math.abs(dx) * 1.3) { lbSwipeAt = Date.now(); lbClose(); }
  }, { passive: true });

  document.addEventListener('keydown', ev => {
    if (!dayPanel.hidden) {
      if (ev.key === 'Tab') {
        const f = [dayPanelClose].concat($$('.daytile', dayPanelBody)).filter(el => el.offsetParent !== null);
        if (f.length) {
          const i = f.indexOf(document.activeElement);
          if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
          else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
          else if (i === -1) { ev.preventDefault(); f[0].focus(); }
        }
        return;
      }
      if (ev.key === 'Escape') { ev.preventDefault(); closeDayPanel(); }
      return;
    }
    if (!lightbox.hidden) {
      if (ev.key === 'Tab') {
        const f = $$('button, a[href]', lightbox).filter(el => el.offsetParent !== null);
        if (f.length) {
          const i = f.indexOf(document.activeElement);
          if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
          else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
        }
        return;
      }
      if (ev.key === 'Escape') lbClose();
      else if (ev.key === 'ArrowLeft') lbShow(galIndex - 1);
      else if (ev.key === 'ArrowRight') lbShow(galIndex + 1);
      return;
    }
    if (ev.key === 'Tab' && !menuOverlay.hidden) {
      // Le nom du site, « Carte » et « Menu » restent accessibles au-dessus du menu.
      const f = [$('.brand'), $('.topbar__carte'), menuBtn].concat($$('a', menuOverlay)).filter(Boolean);
      const i = f.indexOf(document.activeElement);
      if (ev.shiftKey && i <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && i === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      return;
    }
    if (ev.key === 'Escape') {
      if (!menuOverlay.hidden) setMenu(false);
      else if (state.place) closeFiche();
    }
  });

  /* ---------- 14. Pratique : un onglet à la fois (une section courte) ---------- */
  function renderPratique() {
    const P = PRATIQUE;

    // Réservations
    let resa = '<section class="pratique__block ptab" id="pratique-reservations" data-tab="reservations" aria-label="Réservations" hidden><h2 class="sub">Réservations &amp; pré-départ</h2><p class="sublead">Ce qu\'il faut vérifier, réserver ou acheter avant le départ, avec les montants et les sites indiqués dans le roadbook.</p><div class="resa">';
    (P.reservations || []).forEach(r => {
      const warn = /^à /i.test(r.statut);
      resa += '<div class="resa__item"><div class="resa__top"><span class="resa__quand">' + esc(r.quand || '') + '</span><span class="statut' + (warn ? ' statut--warn' : '') + '">' + esc(r.statut) + '</span></div><h3>' + esc(r.titre) + '</h3><p>' + esc(r.detail) + '</p>' + (r.lien ? '<a href="' + esc(r.lien.url) + '" target="_blank" rel="noopener">' + esc(r.lien.label) + ' ↗</a>' : '') + '</div>';
    });
    resa += '</div></section>';

    // Checklist
    let check = '<section class="pratique__block ptab" id="pratique-checklist" data-tab="checklist" aria-label="Checklist" hidden><h2 class="sub">Pré-départ &amp; sac du camper</h2><p class="sublead">Cochez au fil des préparatifs : l\'état est enregistré dans ce navigateur.</p><div class="check">';
    (P.checklist || []).forEach((g, gi) => {
      check += '<div class="check__group"><h3>' + esc(g.groupe) + '</h3><p class="check__progress" data-prog="' + gi + '"></p><ul class="check__list">';
      g.items.forEach((it, ii) => {
        const key = 'c' + gi + '-' + ii;
        check += '<li><label><input type="checkbox" data-check="' + key + '"><span>' + esc(it) + '</span></label></li>';
      });
      check += '</ul></div>';
    });
    check += '</div></section>';

    // Bonus & options
    let bonus = '<section class="pratique__block ptab" id="pratique-bonus" data-tab="bonus" aria-label="Bonus et options" hidden><div class="suggest"><h2 class="sub">Bonus optionnels &amp; options « si souhaité »</h2><p class="sublead">Ces détours ne font pas partie de l\'itinéraire de base : le roadbook les propose « en bonus » ou « si souhaité ». À décider sur place, selon le temps et l\'énergie du jour.</p><div class="suggest__grid">';
    (P.bonus || []).forEach(b => {
      bonus += '<details class="seg seg--bonus bonus-card"><summary><span class="seg__t"><span class="bonus-card__n">Bonus optionnel ' + b.n + '</span> ' + esc(b.titre) + '</span></summary><div class="seg__body"><p class="bonus-card__quand">' + esc(b.quand) + '</p><p>' + esc(b.detail) + '</p><p class="bonus-card__plus">' + esc(b.plus) + '</p><a class="btn btn--line btn--sm" href="#/carte/' + esc(b.lieu) + '">Voir sur la carte</a></div></details>';
    });
    bonus += '</div><div class="suggest__options"><h3>Options « si souhaité »</h3><ul class="opt-list">';
    (P.options || []).forEach(o => {
      bonus += '<li><a href="#/carte/' + esc(o.lieu) + '">' + esc(o.titre) + '</a><em>' + esc(o.quand) + ' · ' + esc(o.plus) + '</em></li>';
    });
    bonus += '</ul></div></div></section>';

    // Contacts
    let contacts = '<section class="pratique__block ptab" id="pratique-contacts" data-tab="contacts" aria-label="Contacts" hidden><h2 class="sub">Numéros d\'urgence &amp; contacts utiles</h2><p class="sublead">Sur un téléphone, les numéros et l\'adresse de courriel sont cliquables.</p><div class="contacts">';
    (P.contacts || []).forEach(g => {
      contacts += '<div class="contacts__group"><h3>' + esc(g.groupe) + '</h3><ul>';
      g.items.forEach(it => {
        const link = it.tel ? '<a href="tel:' + esc(it.tel) + '">' + esc(it.valeur) + '</a>' : it.mail ? '<a href="mailto:' + esc(it.mail) + '">' + esc(it.valeur) + '</a>' : '<a>' + esc(it.valeur) + '</a>';
        contacts += '<li><span>' + esc(it.label) + '</span>' + link + '</li>';
      });
      contacts += '</ul></div>';
    });
    contacts += '</div></section>';

    // Sources et crédits
    const withWiki = LIEUX.filter(p => p.wiki);
    const withImg = LIEUX.filter(p => p.credit);
    // Toutes les photos (principales, supplémentaires des lieux, photos des jours), sans doublon de fichier.
    const allCredits = [];
    const seenCr = {};
    const addCr = (label, cr) => { const k = cr && (cr.page || cr.fichier); if (!k || seenCr[k]) return; seenCr[k] = 1; allCredits.push({ label: label, credit: cr }); };
    if (HERO) addCr(HERO.legende, HERO.credit);
    withImg.forEach(p => addCr(p.nom, p.credit));
    LIEUX.forEach(p => lieuPhotos(p.id).forEach(ph => addCr(p.nom + (ph.legende && ph.legende !== p.nom ? ' — ' + ph.legende : ''), ph.credit)));
    JOURS.forEach(j => jourPhotos(j.n).forEach(ph => addCr('Jour ' + j.n + (ph.legende ? ' — ' + ph.legende : ''), ph.credit)));
    const credits = '<section class="pratique__block ptab" id="pratique-credits" data-tab="credits" aria-label="Sources et crédits" hidden><h2 class="sub">D\'où viennent les textes, les photos et la carte</h2><div class="credits">' +
      '<p><b>Roadbook.</b> Toutes les dates, étapes, distances, horaires, prix, coordonnées GPS, bivouacs et contacts viennent du roadbook « Patagonie en truck camper » de Martin Pomerleau (courriel du 21 décembre 2026). Les descriptions éditoriales les reprennent sans les modifier. Les bonus optionnels et options sont signalés par un losange pointillé et la mention « Bonus optionnel » ou « Option ».</p>' +
      '<p><b>Wikipédia &amp; Wikidata.</b> ' + withWiki.length + ' lieux sont associés à un article Wikipédia (francophone en priorité, hispanophone sinon) dont les coordonnées ont été vérifiées par l\'API pour le même lieu. Les extraits sont repris sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>, avec un lien vers l\'article original dans chaque fiche. Wikidata fournit l\'identification des entités (QID) et quelques coordonnées manquantes.</p>' +
      '<p><b>Photos.</b> Toutes les photos sont des photographies réelles sous licence libre provenant de Wikimedia Commons, retéléchargées et converties en WebP dans <code>assets/img/</code>. Aucune image n\'est générée par IA. Chaque photo est créditée (auteur, licence, page Commons) sous la photo principale du jour, dans la rangée de photos du jour, dans sa fiche lieu, dans la galerie et ci-dessous.</p>' +
      '<p><b>Carte.</b> Leaflet 1.9.4 (vendorisé). Fond : OpenStreetMap (© OpenStreetMap contributors, ODbL). Le tracé routier indicatif a été calculé une fois avec OSRM à partir des points réels du roadbook, puis figé dans <code>data/trace.js</code> ; traversiers et randonnées sont figurés en pointillés.</p>' +
      '<details><summary>Crédits photo (' + allCredits.length + ')</summary><ul>' +
      allCredits.map(o => '<li><b>' + esc(o.label) + '</b> — ' + esc(o.credit.auteur) + ', ' + esc(o.credit.licence) + ' · <a href="' + esc(o.credit.page) + '" target="_blank" rel="noopener">Commons</a></li>').join('') +
      '</ul></details>' +
      '<details><summary>Articles Wikipédia utilisés (' + withWiki.length + ')</summary><ul>' +
      withWiki.map(p => '<li><b>' + esc(p.nom) + '</b> — « ' + esc(p.wiki.titre) + ' », Wikipédia ' + (p.wiki.langue === 'fr' ? 'francophone' : 'hispanophone') + ' · <a href="' + esc(p.wiki.url) + '" target="_blank" rel="noopener">article</a></li>').join('') +
      '</ul></details>' +
      '</div></section>';

    $('#pratiqueContent').innerHTML = resa + check + bonus + contacts + credits;
  }
  renderPratique();

  // Un onglet à la fois : la page reste courte. Chaque onglet a son adresse (#/pratique/checklist…).
  function showPratique(tab) {
    if (PRATIQUE_TABS.indexOf(tab) < 0) tab = 'reservations';
    const changed = state.tab !== tab;
    state.tab = tab;
    $$('#pratiqueContent > section').forEach(p => { p.hidden = p.dataset.tab !== tab; });
    $$('#pratiqueTabs a').forEach(a => {
      if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (changed) jumpTo(0);
  }

  // Checklist : persistance locale
  const CHECK_KEY = 'patagonie-truck-camper-checklist-v1';
  let checked = {};
  try { checked = JSON.parse(localStorage.getItem(CHECK_KEY) || '{}') || {}; } catch (e) { checked = {}; }
  function updateProgress() {
    (PRATIQUE.checklist || []).forEach((g, gi) => {
      const inputs = $$('input[data-check^="c' + gi + '"]');
      const done = inputs.filter(i => i.checked).length;
      const el = $('[data-prog="' + gi + '"]');
      if (el) el.innerHTML = '<b>' + done + '</b> / ' + inputs.length + ' fait' + (done > 1 ? 's' : '');
    });
  }
  $$('input[data-check]').forEach(inp => {
    inp.checked = !!checked[inp.dataset.check];
    inp.addEventListener('change', () => {
      checked[inp.dataset.check] = inp.checked;
      try { localStorage.setItem(CHECK_KEY, JSON.stringify(checked)); } catch (e) { /* stockage indisponible */ }
      updateProgress();
    });
  });
  updateProgress();

  /* ---------- 15. Démarrage ---------- */
  stripDays.addEventListener('scroll', () => updateStripHint(stripDays), { passive: true });
  window.addEventListener('resize', () => {
    syncBars();
    updateStripHint(stripDays);
  });

  /* ---------- 15. Démarrage ---------- */
  function start() {
    syncBars();
    observeReveals();
    applyRoute();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
