/* ==========================================================================
   Patagonie en truck camper — application du site (vanilla JS, sans build)
   Données : data/lieux.js, data/jours.js, data/trace.js, data/pratique.js, data/galerie.js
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

  const state = { day: 'all', place: null, cats: new Set(CAT_ORDER), touched: false, readDay: null, mapReady: false };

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
  // Saut direct au-delà de 2,5 écrans, défilement doux en dessous.
  // Un saut laisse la barre supérieure visible : sur mobile, on réserve toujours sa hauteur
  // (60 px) pour que le titre visé ne passe pas dessous.
  function scrollToTarget(el, fixedOffset) {
    if (!el) return;
    const raw = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
    const offset = fixedOffset != null ? fixedOffset : (isMobile() ? 68 : (parseFloat(getComputedStyle(el).scrollMarginTop) || 84));
    const y = Math.max(0, raw - offset);
    if (Math.abs(y - window.scrollY) > window.innerHeight * 2.5) jumpTo(y);
    else window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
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

  /* ---------- 5. En-tête, menu mobile ---------- */
  const topbar = $('#topbar');
  const menuBtn = $('#menuBtn');
  const menuOverlay = $('#menuOverlay');
  let menuReturnFocus = null;
  function setMenu(open) {
    menuOverlay.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.textContent = open ? 'Fermer' : 'Menu';
    if (topbar) topbar.classList.toggle('is-menu-open', open);
    if (open) {
      menuReturnFocus = document.activeElement;
      lockScroll(true);
      const first = $('a', menuOverlay);
      if (first) first.focus({ preventScroll: true });
    } else {
      lockScroll(false);
      const back = menuReturnFocus && document.contains(menuReturnFocus) ? menuReturnFocus : menuBtn;
      menuReturnFocus = null;
      if (back) back.focus({ preventScroll: true });
    }
    if (topbar) topbar.classList.toggle('is-solid', open || window.scrollY > window.innerHeight * 0.65);
  }
  menuBtn.addEventListener('click', () => setMenu(menuOverlay.hidden));
  $$('a', menuOverlay).forEach(a => a.addEventListener('click', () => setMenu(false)));
  // Liens d'ancre de l'en-tête et du menu : saut direct sur longue distance.
  function onAnchorClick(ev) {
    const a = ev.currentTarget;
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    ev.preventDefault();
    if (!menuOverlay.hidden) setMenu(false);
    scrollToTarget(el);
    if (window.history && history.replaceState) history.replaceState(null, '', '#' + el.id);
  }

  // La barre reste toujours visible : « Carte » et « Menu » sont accessibles partout.
  function onScroll() {
    if (menuOverlay.hidden) topbar.classList.toggle('is-solid', window.scrollY > window.innerHeight * 0.65);
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 6. Apparitions au scroll ---------- */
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

  /* ---------- 7. Accueil : crédit photo, chiffres ---------- */
  if (HERO) {
    const hc = $('#heroCredit');
    if (hc) hc.innerHTML = esc(HERO.legende) + ' — <a href="' + esc(HERO.credit.page) + '" target="_blank" rel="noopener">' + esc(HERO.credit.auteur) + '</a>, ' + esc(HERO.credit.licence);
  }
  $('#statLieux').textContent = LIEUX.length;
  $('#statBivouacs').textContent = LIEUX.filter(p => p.cat.indexOf('bivouac') > -1).length;

  /* ---------- 8. Cartes des trois étapes ---------- */
  $('#etapes').innerHTML = ETAPES.map(e => {
    const p = byId[e.image];
    const j1 = e.jours[0], j2 = e.jours[e.jours.length - 1];
    return '<a class="etape-card" href="#etape-' + e.id + '" data-reveal>' +
      '<div class="etape-card__fig"><img src="assets/img/' + p.image.fichierS + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:900px) 120px, 30vw" alt="' + esc(p.nom) + '" loading="lazy" decoding="async"><span class="etape-card__num">Étape ' + ROMAIN[e.id] + '</span></div>' +
      '<p class="etape-card__dates">' + esc(e.dates) + ' · ' + e.jours.length + ' jours</p>' +
      '<h3>' + esc(e.titre) + '</h3>' +
      '<p>' + esc(e.resume) + '</p>' +
      '<span class="etape-card__link">Jours ' + j1 + ' à ' + j2 + '</span>' +
      '</a>';
  }).join('');

  /* ---------- 9. Itinéraire (timeline) ---------- */
  function lieuChip(id, extra) {
    const p = byId[id];
    if (!p) return '';
    return '<button type="button" class="pchip' + (isBonus(p) ? ' pchip--bonus' : '') + '" style="--c:' + catColor(p) + '" data-lieu="' + id + '"><span class="pchip__dot"></span>' + esc(p.nom) + '</button>';
  }
  function noteHTML(cls, strong, text) {
    return '<div class="jour__note jour__note--' + cls + '"><div><strong>' + strong + '</strong>' + esc(text) + '</div></div>';
  }
  function jourHTML(j) {
    const p = byId[j.image];
    const e = etapeByN[j.etape];
    const d = j.deplacement;
    let next = '';
    if (d) {
      next = '<div class="jour__next"><span>Ensuite</span><b>' + esc(d.vers) + '</b>' + fmt(d.km) + ' km · ' + esc(d.temps) + (d.detail ? ' <em>— ' + esc(d.detail) + '</em>' : '') + '</div>';
    } else {
      next = '<div class="jour__next jour__next--fin"><span>Fin du voyage</span><b>Punta Arenas</b> <em>restitution du truck camper et vol retour</em></div>';
    }
    return '<article class="jour" id="jour-' + j.n + '" data-jour="' + j.n + '" style="--ec:' + EC[j.etape] + '" data-reveal>' +
      '<div class="jour__rail">' +
        '<span class="jour__num"><small>Jour</small>' + pad(j.n) + '</span>' +
        '<span class="jour__date">' + esc(j.date) + ' ' + esc(j.dateLong.split(' ').slice(-1)[0]) + '</span>' +
        '<span class="jour__week">' + esc(j.dateLong.split(' ')[0]) + '</span>' +
        '<span class="jour__badge">Étape ' + ROMAIN[j.etape] + '</span>' +
      '</div>' +
      '<div class="jour__body">' +
        '<h3 class="jour__titre">' + esc(j.titre) + '</h3>' +
        (p && p.image ? '<figure class="jour__fig">' + imgHTML(p, '(max-width:760px) 100vw, 780px') + '<figcaption>' + esc(p.nom) + ' — ' + creditLine(p) + '</figcaption></figure>' : '') +
        '<p class="jour__texte">' + esc(j.texte) + '</p>' +
        '<div class="jour__lieux"><span class="jour__lieux-label">Lieux du jour</span>' + j.lieux.map(id => lieuChip(id)).join('') + '</div>' +
        '<div class="jour__prog"><h4>Au programme</h4><ul>' + (j.activites || []).map(a => '<li>' + esc(a) + '</li>').join('') + '</ul></div>' +
        (j.alerte ? noteHTML('alerte', 'À la douane', j.alerte) : '') +
        (j.bonus ? noteHTML('bonus', 'Bonus optionnel', j.bonus) : '') +
        (j.option ? noteHTML('option', 'Option', j.option) : '') +
        (j.bivouac ? noteHTML('bivouac', 'Nuit', j.bivouac) : '') +
        next +
      '</div>' +
      '</article>';
  }
  $('#timeline').innerHTML = ETAPES.map(e =>
    '<header class="etape-head" id="etape-' + e.id + '" style="--ec:' + EC[e.id] + '" data-reveal>' +
      '<div class="etape-head__num"><small>Étape</small>' + ROMAIN[e.id] + '</div>' +
      '<div><p class="etape-head__meta">' + esc(e.dates) + ' · ' + e.jours.length + ' jours · J' + e.jours[0] + ' à J' + e.jours[e.jours.length - 1] + '</p>' +
      '<h3>' + esc(e.titre) + '</h3><p class="etape-head__resume">' + esc(e.resume) + '</p></div>' +
    '</header>' +
    e.jours.map(n => jourHTML(jourByN[n])).join('')
  ).join('');

  /* ---------- 10. Carte ---------- */
  const mapEl = $('#map');
  let map = null, markers = {}, legs = [], homeBounds = null;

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
      m.on('click', () => openPlace(p.id, { fromMap: true }));
      m.addTo(map);
      markers[p.id] = { marker: m, place: p };
    });

    homeBounds = L.latLngBounds(LIEUX.map(p => [p.lat, p.lng]));
    map.fitBounds(homeBounds, { padding: [40, 40] });
    if (isMobile()) map.setZoom(Math.max(map.getZoom() - 1, 4));
    state.mapReady = true;
    applyFilters();

    // Molette : activée après un clic sur la carte, désactivée quand on la quitte.
    map.on('click focus', () => map.scrollWheelZoom.enable());
    mapEl.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());
    mapEl.addEventListener('blur', () => map.scrollWheelZoom.disable(), true);
  }

  // La carte (Leaflet, les tuiles et les 63 marqueurs) ne se charge qu'à l'approche de sa
  // section : rien de tout cela ne pèse sur le premier affichage du téléphone.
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

  const legendList = $('#legendList');
  legendList.innerHTML = CAT_ORDER.map(k => {
    const c = CATS[k];
    const n = LIEUX.filter(p => primaryCat(p) === k).length;
    return '<li><button type="button" class="lg" data-cat="' + k + '" aria-pressed="true" style="--c:' + c.color + '"><span class="lg__dot">' + c.icon + '</span>' + esc(c.label) + '<span class="lg__count">' + n + '</span></button></li>';
  }).join('');

  // L'élément DOM d'un marqueur n'existe qu'une fois la vue de la carte définie :
  // on le récupère à chaque fois via marker.getElement().
  const markerEl = id => { const m = markers[id]; return m ? m.marker.getElement() : null; };
  function applyFilters() {
    LIEUX.forEach(p => {
      const el = markerEl(p.id);
      if (el) el.classList.toggle('is-hidden', !state.cats.has(primaryCat(p)));
    });
  }

  function padBounds(zoom) {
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

  // Met en évidence un jour (pastilles, timeline, marqueurs, tracé) sans déplacer la carte.
  function highlightDay(n) {
    state.day = n;
    const num = n === 'all' ? 'all' : Number(n);
    $$('.chip--jour', stripDays).forEach(c => c.classList.toggle('is-active', num !== 'all' && Number(c.dataset.jour) === num));
    $$('.chip--all').forEach(c => c.classList.toggle('is-active', num === 'all'));
    // Amène la pastille du jour actif au centre de la bande défilante.
    const activeChip = num === 'all' ? null : $('.chip--jour.is-active', stripDays);
    if (activeChip && stripDays.scrollTo) {
      const target = activeChip.offsetLeft - stripDays.clientWidth / 2 + activeChip.offsetWidth / 2;
      stripDays.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    const ids = num === 'all' ? null : (jourByN[num] ? jourByN[num].lieux : []);
    $$('.jour').forEach(a => a.classList.toggle('is-current', num !== 'all' && Number(a.dataset.jour) === num));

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
    if (state.mapReady) applyFilters();
  }

  function selectDay(n, opts) {
    opts = opts || {};
    state.touched = true;
    const num = n === 'all' ? 'all' : Number(n);
    if (state.place && opts.closeCard !== false) closeFiche();
    ensureMap();
    highlightDay(num);
    if (!map) return;
    if (num === 'all') fitHome();
    else if (jourByN[num]) fitPlaces(jourByN[num].lieux);
  }

  // Clic sur une pastille de jour ou sur "Tout le voyage" (qui recentre aussi la carte).
  $('#mapbox').addEventListener('click', ev => {
    const chip = ev.target.closest('.chip');
    if (chip) selectDay(chip.dataset.jour);
  });

  // Légende : filtres par catégorie et repli.
  legendList.addEventListener('click', ev => {
    const btn = ev.target.closest('.lg');
    if (!btn) return;
    const k = btn.dataset.cat;
    if (state.cats.has(k)) state.cats.delete(k); else state.cats.add(k);
    btn.setAttribute('aria-pressed', state.cats.has(k) ? 'true' : 'false');
    applyFilters();
  });
  const legend = $('#legend'), legendToggle = $('#legendToggle');
  if (isMobile()) { legendToggle.setAttribute('aria-expanded', 'false'); legend.dataset.open = 'false'; }
  legendToggle.addEventListener('click', () => {
    const open = legendToggle.getAttribute('aria-expanded') !== 'true';
    legendToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    legend.dataset.open = open ? 'true' : 'false';
  });

  /* ---------- 11. Fiche lieu ---------- */
  const fiche = $('#fiche');
  const mapbox = $('#mapbox');
  let lastFocused = null;

  function flyToPlace(p, zoom) {
    if (!map) return;
    const z = Math.round(Math.min(Math.max(zoom || 12, 10), 14));
    const pt = map.project([p.lat, p.lng], z);
    if (!isMobile()) pt.x += 200; // laisse la place au panneau latéral
    const target = map.unproject(pt, z);
    map.flyTo(target, z, { animate: !reduceMotion, duration: 0.85 });
  }

  function wikiBlock(p) {
    if (!p.wiki) return '<h4 class="fiche__h">Wikipédia</h4><p class="fiche__foot">Aucun article vérifié correspondant à ce lieu sur Wikipédia (francophone ou hispanophone).</p>';
    const w = p.wiki;
    const langName = w.langue === 'fr' ? 'Wikipédia francophone' : 'Wikipédia hispanophone';
    return '<div class="fiche__wiki">' +
      '<div class="wtag">' + esc(langName) + '</div>' +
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
    const cat = CATS[primaryCat(p)] || CATS.site;
    const tags = [];
    (p.cat || []).forEach(k => { if (CATS[k]) tags.push('<span class="ftag" style="--c:' + CATS[k].color + '"><i></i>' + esc(CATS[k].label) + '</span>'); });
    if (p.bonus) tags.push('<span class="ftag ftag--bonus"><i></i>Bonus optionnel</span>');
    if (p.option) tags.push('<span class="ftag ftag--bonus"><i></i>Option « si souhaité »</span>');
    const c = p.credit || {};
    const jours = p.jours.map(n => {
      const j = jourByN[n];
      return '<button type="button" class="jchip" data-gojour="' + n + '" style="--ec:' + EC[j.etape] + '"><b>J' + n + '</b> ' + esc(j.titre) + '</button>';
    }).join('');
    const srcNote = coordSourceNote(p);

    fiche.innerHTML =
      '<div class="fiche__hero">' +
        (p.image ? '<img src="assets/img/' + p.image.fichier + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:900px) 100vw, 430px" alt="' + esc(p.nom) + '" decoding="async">' : '') +
        '<button type="button" class="fiche__close" aria-label="Fermer la fiche">×</button>' +
        '<p class="fiche__credit">' + creditLine(p) + '</p>' +
      '</div>' +
      '<div class="fiche__body">' +
        '<div class="fiche__tags">' + tags.join('') + '</div>' +
        '<h3>' + esc(p.nom) + '</h3>' +
        (p.soustitre ? '<p class="fiche__sub">' + esc(p.soustitre) + '</p>' : '') +
        '<dl class="fiche__facts">' +
          '<dt>Coordonnées</dt><dd>' + coordText(p) + '</dd>' +
          '<dt>Région</dt><dd>' + esc(p.region) + '</dd>' +
          '<dt>Pays</dt><dd>' + esc(p.pays) + '</dd>' +
        '</dl>' +
        // Seul chemin vers un jour depuis la fiche : les puces ci-dessous, tout de suite après les faits.
        '<h4 class="fiche__h">Dans l\'itinéraire</h4>' +
        '<div class="fiche__jours">' + jours + '</div>' +
        '<p class="fiche__resume">' + esc(p.resume) + '</p>' +
        '<h4 class="fiche__h">Particularités</h4>' +
        '<ul class="fiche__list">' + (p.faits || []).map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>' +
        wikiBlock(p) +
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
    fiche.scrollTop = 0;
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

  function closeFiche() {
    if (!state.place) return;
    state.place = null;
    fiche.classList.remove('is-open');
    fiche.setAttribute('aria-hidden', 'true');
    mapbox.classList.remove('has-fiche');
    lockScroll(false);
    if (map) {
      LIEUX.forEach(p => { const el = markerEl(p.id); if (el) el.classList.remove('is-active'); });
    }
    if (lastFocused && document.contains(lastFocused) && !isMobile()) lastFocused.focus({ preventScroll: true });
  }

  fiche.addEventListener('click', ev => {
    if (ev.target.closest('.fiche__close')) { closeFiche(); return; }
    const jb = ev.target.closest('[data-gojour]');
    if (jb) {
      const n = Number(jb.dataset.gojour);
      closeFiche();
      goToJour(n);
    }
  });

  // Aller à un jour précis dans la timeline.
  function goToJour(n) {
    const el = $('#jour-' + n);
    if (!el) return;
    if (map && jourByN[n]) highlightDay(n);
    state.touched = true;
    scrollToTarget(el, isMobile() ? null : 84);
    el.classList.add('is-flash');
    window.setTimeout(() => el.classList.remove('is-flash'), 1600);
  }

  // Clics dans la timeline : puce de lieu ou bouton "Voir sur la carte".
  const timeline = $('#timeline');
  timeline.addEventListener('click', ev => {
    const chip = ev.target.closest('.pchip[data-lieu]');
    if (chip) {
      goToMapForPlace(chip.dataset.lieu);
    }
  });
  function goToMapForPlace(id) {
    const p = byId[id];
    if (!p) return;
    // Si un jour est déjà sélectionné et contient le lieu, on le garde ; sinon on prend le premier jour du lieu.
    let day = p.jours[0];
    if (state.day !== 'all' && p.jours.indexOf(Number(state.day)) > -1) day = Number(state.day);
    state.touched = true;
    ensureMap();
    highlightDay(day);
    scrollToMap();
    window.setTimeout(() => openPlace(id, { noFocus: true }), reduceMotion ? 10 : 80);
  }
  // Amène la carte (et non le titre de la section) en haut de l'écran, sans animation :
  // un défilement fluide sur plusieurs milliers de pixels serait interrompu par l'ouverture de la fiche.
  function scrollToMap() {
    // Sur mobile, la barre supérieure (60 px) reste visible après un saut : on laisse la place
    // à la bande des jours pour qu'elle ne passe pas dessous.
    const y = mapbox.getBoundingClientRect().top + window.scrollY - (isMobile() ? 68 : 78);
    jumpTo(y);
  }

  /* ---------- 12. Jour en cours de lecture : repère discret sur sa pastille ---------- */
  if ('IntersectionObserver' in window) {
    const readObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        state.readDay = Number(en.target.dataset.jour);
        $$('.chip--jour', stripDays).forEach(c => c.classList.toggle('is-read', Number(c.dataset.jour) === state.readDay));
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    $$('.jour').forEach(el => readObs.observe(el));
  }

  /* ---------- 13. Galerie + visionneuse ---------- */
  const PATTERN = ['big', 'tall', '', 'wide', '', 'tall', '', 'wide', 'tall', 'big', '', '', 'wide', 'tall', '', 'big', '', 'tall'];
  const galItems = GALERIE.map(id => byId[id]).filter(Boolean);
  $('#mosaic').innerHTML = galItems.map((p, i) =>
    '<button type="button" class="mosaic__item ' + (PATTERN[i % PATTERN.length] || '') + '" data-gal="' + i + '" aria-label="Agrandir la photo : ' + esc(p.nom) + '">' +
      '<img src="assets/img/' + p.image.fichierS + '" srcset="assets/img/' + p.image.fichierS + ' 800w, assets/img/' + p.image.fichier + ' 1600w" sizes="(max-width:760px) 50vw, 25vw" alt="' + esc(p.nom + ' — ' + (p.soustitre || '')) + '" loading="lazy" decoding="async">' +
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
  function lbClose() {
    lightbox.hidden = true;
    lockScroll(false);
    lbImg.removeAttribute('srcset');
    lbImg.src = '';
    if (lbReturn && document.contains(lbReturn)) lbReturn.focus();
  }
  $('#mosaic').addEventListener('click', ev => {
    const btn = ev.target.closest('.mosaic__item');
    if (btn) lbOpen(Number(btn.dataset.gal));
  });
  $('#lbClose').addEventListener('click', lbClose);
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

  /* ---------- 14. Pratique ---------- */
  function renderPratique() {
    const P = PRATIQUE;
    let h = '';

    // Réservations
    h += '<div class="pratique__block" id="reservations"><p class="kicker">Avant de partir</p><h3 class="sub">Réservations &amp; pré-départ</h3><p class="sublead">Ce qu\'il faut vérifier, réserver ou acheter avant le départ, avec les montants et les sites indiqués dans le roadbook.</p><div class="resa">';
    (P.reservations || []).forEach(r => {
      const warn = /^à /i.test(r.statut);
      h += '<div class="resa__item"><div class="resa__top"><span class="resa__quand">' + esc(r.quand || '') + '</span><span class="statut' + (warn ? ' statut--warn' : '') + '">' + esc(r.statut) + '</span></div><h4>' + esc(r.titre) + '</h4><p>' + esc(r.detail) + '</p>' + (r.lien ? '<a href="' + esc(r.lien.url) + '" target="_blank" rel="noopener">' + esc(r.lien.label) + ' ↗</a>' : '') + '</div>';
    });
    h += '</div></div>';

    // Checklist
    h += '<div class="pratique__block" id="checklist"><p class="kicker">Checklist</p><h3 class="sub">Pré-départ &amp; sac du camper</h3><p class="sublead">Cochez au fil des préparatifs : l\'état est enregistré dans ce navigateur.</p><div class="check">';
    (P.checklist || []).forEach((g, gi) => {
      h += '<div class="check__group"><h4>' + esc(g.groupe) + '</h4><p class="check__progress" data-prog="' + gi + '"></p><ul class="check__list">';
      g.items.forEach((it, ii) => {
        const key = 'c' + gi + '-' + ii;
        h += '<li><label><input type="checkbox" data-check="' + key + '"><span>' + esc(it) + '</span></label></li>';
      });
      h += '</ul></div>';
    });
    h += '</div></div>';

    // Bonus & options
    h += '<div class="pratique__block" id="bonus"><div class="suggest"><div class="suggest__head"><span class="suggest__badge">Suggestions</span><h3 class="sub">Bonus optionnels &amp; options « si souhaité »</h3></div><p class="sublead">Ces détours ne font pas partie de l\'itinéraire de base : le roadbook les propose « en bonus » ou « si souhaité ». À décider sur place, selon le temps et l\'énergie du jour.</p><div class="suggest__grid">';
    (P.bonus || []).forEach(b => {
      h += '<article class="bonus-card"><span class="bonus-card__n">Bonus optionnel ' + b.n + '</span><h4>' + esc(b.titre) + '</h4><p class="bonus-card__quand">' + esc(b.quand) + '</p><p>' + esc(b.detail) + '</p><p class="bonus-card__plus">' + esc(b.plus) + '</p><button type="button" class="btn btn--line btn--sm" data-lieu-go="' + b.lieu + '">Voir sur la carte</button></article>';
    });
    h += '</div><div class="suggest__options"><h4>Options « si souhaité »</h4><ul class="opt-list">';
    (P.options || []).forEach(o => {
      h += '<li><button type="button" data-lieu-go="' + o.lieu + '">' + esc(o.titre) + '</button><em>' + esc(o.quand) + ' · ' + esc(o.plus) + '</em></li>';
    });
    h += '</ul></div></div></div>';

    // Contacts
    h += '<div class="pratique__block" id="contacts"><p class="kicker">Contacts</p><h3 class="sub">Numéros d\'urgence &amp; contacts utiles</h3><p class="sublead">Sur un téléphone, les numéros et l\'adresse de courriel sont cliquables.</p><div class="contacts">';
    (P.contacts || []).forEach(g => {
      h += '<div class="contacts__group"><h4>' + esc(g.groupe) + '</h4><ul>';
      g.items.forEach(it => {
        const link = it.tel ? '<a href="tel:' + esc(it.tel) + '">' + esc(it.valeur) + '</a>' : it.mail ? '<a href="mailto:' + esc(it.mail) + '">' + esc(it.valeur) + '</a>' : '<a>' + esc(it.valeur) + '</a>';
        h += '<li><span>' + esc(it.label) + '</span>' + link + '</li>';
      });
      h += '</ul></div>';
    });
    h += '</div></div>';

    // Sources et crédits
    const withWiki = LIEUX.filter(p => p.wiki);
    const withImg = LIEUX.filter(p => p.credit);
    h += '<div class="pratique__block" id="credits"><p class="kicker">Sources &amp; crédits</p><h3 class="sub">D\'où viennent les textes, les photos et la carte</h3><div class="credits">' +
      '<p><b>Roadbook.</b> Toutes les dates, étapes, distances, horaires, prix, coordonnées GPS, bivouacs et contacts viennent du roadbook « Patagonie en truck camper » de Martin Pomerleau (courriel du 21 décembre 2026). Les descriptions éditoriales les reprennent sans les modifier. Les bonus optionnels et options sont signalés par un losange pointillé et la mention « Bonus optionnel » ou « Option ».</p>' +
      '<p><b>Wikipédia &amp; Wikidata.</b> ' + withWiki.length + ' lieux sont associés à un article Wikipédia (francophone en priorité, hispanophone sinon) dont les coordonnées ont été vérifiées par l\'API pour le même lieu. Les extraits sont repris sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>, avec un lien vers l\'article original dans chaque fiche. Wikidata fournit l\'identification des entités (QID) et quelques coordonnées manquantes.</p>' +
      '<p><b>Photos.</b> Toutes les photos sont des photographies réelles sous licence libre provenant de Wikimedia Commons, retéléchargées et converties en WebP dans <code>assets/img/</code>. Aucune image n\'est générée par IA. Chaque photo est créditée (auteur, licence, page Commons) dans sa fiche, dans la galerie et ci-dessous.</p>' +
      '<p><b>Carte.</b> Leaflet 1.9.4 (vendorisé). Fond : OpenStreetMap (© OpenStreetMap contributors, ODbL). Le tracé routier indicatif a été calculé une fois avec OSRM à partir des points réels du roadbook, puis figé dans <code>data/trace.js</code> ; traversiers et randonnées sont figurés en pointillés.</p>' +
      '<details><summary>Crédits photo (' + (withImg.length + (HERO ? 1 : 0)) + ')</summary><ul>' +
      (HERO ? '<li><b>' + esc(HERO.legende) + '</b> — ' + esc(HERO.credit.auteur) + ', ' + esc(HERO.credit.licence) + ' · <a href="' + esc(HERO.credit.page) + '" target="_blank" rel="noopener">Commons</a></li>' : '') +
      withImg.map(p => '<li><b>' + esc(p.nom) + '</b> — ' + esc(p.credit.auteur) + ', ' + esc(p.credit.licence) + ' · <a href="' + esc(p.credit.page) + '" target="_blank" rel="noopener">Commons</a></li>').join('') +
      '</ul></details>' +
      '<details><summary>Articles Wikipédia utilisés (' + withWiki.length + ')</summary><ul>' +
      withWiki.map(p => '<li><b>' + esc(p.nom) + '</b> — « ' + esc(p.wiki.titre) + ' », Wikipédia ' + (p.wiki.langue === 'fr' ? 'francophone' : 'hispanophone') + ' · <a href="' + esc(p.wiki.url) + '" target="_blank" rel="noopener">article</a></li>').join('') +
      '</ul></details>' +
      '</div></div>';

    $('#pratiqueContent').innerHTML = h;
  }
  renderPratique();

  // Checklist : persistance locale
  const CHECK_KEY = 'patagonie-truck-camper-checklist-v1';
  let checked = {};
  try { checked = JSON.parse(localStorage.getItem(CHECK_KEY) || '{}') || {}; } catch (e) { checked = {}; }
  function updateProgress() {
    (PRATIQUE.checklist || []).forEach((g, gi) => {
      const inputs = $$('input[data-check^="c' + gi + '-"]');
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

  // Boutons "Voir sur la carte" de la section Pratique
  $('#pratiqueContent').addEventListener('click', ev => {
    const b = ev.target.closest('[data-lieu-go]');
    if (b && b.dataset.lieuGo) { selectDay('all', { closeCard: false }); goToMapForPlace(b.dataset.lieuGo); }
  });

  /* ---------- 15. Démarrage ---------- */
  function start() {
    if ('IntersectionObserver' in window) {
      const mapObs = new IntersectionObserver(entries => {
        if (entries.some(en => en.isIntersecting)) { mapObs.disconnect(); ensureMap(); }
      }, { rootMargin: '700px 0px' });
      mapObs.observe(mapEl);
    } else ensureMap();
    observeReveals();
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', onAnchorClick));
    onScroll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
