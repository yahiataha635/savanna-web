/* SAVANNA WEB — the screens around the table
   How to Play · Cards Library · Card Details · Event Deck · Settings
   Loaded after ui.js: it only reads the game globals, it never changes the rules. */

(function () {
  const $id = (id) => document.getElementById(id);
  const KEY = 'savanna-web-prefs';
  let prefs = { music: false, sfx: true, mode: 'bot' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
  const savePrefs = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } };

  /* ---------- overlays ---------- */
  const open = (id) => { const n = $id(id); if (n) n.hidden = false; };
  const close = (id) => { const n = $id(id); if (n) n.hidden = true; };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-close]');
    if (btn) { close(btn.dataset.close); return; }
    if (e.target.classList && e.target.classList.contains('overlay')) {
      if (e.target.id && e.target.id !== 'startScreen') e.target.hidden = true;
    }
  });

  /* ---------- sound ---------- */
  let AC = null;
  const ctx = () => {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      AC = new C();
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  };
  function blip(freq, dur, type, vol) {
    if (!prefs.sfx) return;
    const c = ctx(); if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.value = vol || 0.05;
    o.connect(g); g.connect(c.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + (dur || 0.09));
    o.stop(c.currentTime + (dur || 0.09) + 0.02);
  }
  let pad = null;
  function musicOn(on) {
    const c = ctx(); if (!c) return;
    if (on && !pad) {
      const g = c.createGain(); g.gain.value = 0.0001; g.connect(c.destination);
      const a = c.createOscillator(); a.type = 'sine'; a.frequency.value = 110;
      const b = c.createOscillator(); b.type = 'sine'; b.frequency.value = 164.81;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
      a.connect(f); b.connect(f); f.connect(g); a.start(); b.start();
      g.gain.linearRampToValueAtTime(0.02, c.currentTime + 2.5);
      pad = { a, b, g };
    } else if (!on && pad) {
      const { a, b, g } = pad; pad = null;
      g.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.8);
      setTimeout(() => { try { a.stop(); b.stop(); } catch (e) { /* already stopped */ } }, 900);
    }
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('.card')) blip(560, 0.07, 'triangle', 0.04);
    else if (e.target.closest('.row')) blip(400, 0.08, 'triangle', 0.045);
    else if (e.target.closest('.cta, .primary-btn, .secondary-btn, .lib-tab')) blip(680, 0.06, 'sine', 0.035);
  }, true);

  /* ---------- how to play ---------- */
  const howto = $id('menuHowto');
  if (howto) howto.addEventListener('click', () => open('howtoOverlay'));
  const stepIcons = $id('stepIcons');
  if (stepIcons && typeof EVENTS !== 'undefined') {
    stepIcons.innerHTML = EVENTS.slice(0, 4)
      .map((ev) => `<span class="ev-mini" title="${pick(ev.name, ev.nameAr)}">${ev.icon || ''}</span>`)
      .join('');
  }
  const howtoRules = $id('howtoFullRules');
  if (howtoRules) howtoRules.addEventListener('click', () => { close('howtoOverlay'); open('rulesOverlay'); });

  /* ---------- cards library ---------- */
  const LIB_TABS = ['all', 'producer', 'primary', 'secondary', 'apex', 'recycler'];
  function renderLibrary(tier) {
    const grid = $id('libGrid');
    if (!grid || typeof CARDS === 'undefined') return;
    grid.innerHTML = Object.values(CARDS)
      .filter((d) => tier === 'all' || d.tier === tier)
      .map((d) => `<button class="lib-item" data-card="${d.id}" type="button">${cardHTML({ uid: 'lib-' + d.id, id: d.id, bonus: 0 }, { full: true })}</button>`)
      .join('');
  }
  const libBtn = $id('menuLibrary');
  if (libBtn) libBtn.addEventListener('click', () => { renderLibrary('all'); open('libraryOverlay'); });
  const tabs = $id('libTabs');
  if (tabs) {
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('.lib-tab');
      if (!b) return;
      tabs.querySelectorAll('.lib-tab').forEach((n) => n.classList.toggle('is-on', n === b));
      currentTier = LIB_TABS.includes(b.dataset.tier) ? b.dataset.tier : 'all';
      renderLibrary(currentTier);
    });
  }

  /* ---------- card details ---------- */
  function openDetails(id) {
    const d = typeof CARDS !== 'undefined' ? CARDS[id] : null;
    if (!d) return;
    const eats = d.tier === 'producer' ? t('sunlight')
      : d.exempt ? t('carrion')
        : joinList(d.eats.map((k) => CARDS[k].name));
    const eatenBy = d.eatenBy.length ? joinList(d.eatenBy.map((k) => CARDS[k].name)) : t('nothingOnBoard');
    $id('detailsCard').innerHTML = cardHTML({ uid: 'det-' + id, id, bonus: 0 }, { full: true });
    $id('detailsOverlay').dataset.card = id;
    $id('detailsList').innerHTML = `
      <dt>${t('type')}</dt><dd><span class="details-pill" style="background:${TIERS[d.tier].color}">${tierLabel(d.tier)}</span></dd>
      <dt>${t('points')}</dt><dd>${t(TIERS[d.tier].points > 1 ? 'ptsEach' : 'ptsEachOne', { n: TIERS[d.tier].points })}</dd>
      <dt>${t('eats')}</dt><dd>${eats}</dd>
      <dt>${t('eatenBy')}</dt><dd>${eatenBy}</dd>
      <dt>${t('fact')}</dt><dd>${pick(d.skill, d.skillAr) || ''}</dd>`;
    open('detailsOverlay');
  }
  const grid = $id('libGrid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const item = e.target.closest('.lib-item');
      if (item) openDetails(item.dataset.card);
    });
  }

  /* ---------- event deck ---------- */
  const evFan = $id('evFan');
  function renderEventFan() {
    if (!evFan || typeof EVENTS === 'undefined') return;
    const deck = (typeof G !== 'undefined' && G.eventDeck && G.eventDeck.length) ? G.eventDeck.slice() : EVENTS.slice();
    const left = deck.length;
    const list = deck.slice(-5);
    evFan.innerHTML = list.map((ev, i) => `
      <div class="ev-card" style="--r:${(i - 2) * 2.2}deg">
        <div class="ev-ico">${ev.icon || ''}</div>
        <h4>${pick(ev.name, ev.nameAr)}</h4>
        <p>${pick(ev.rule, ev.ruleAr)}</p>
      </div>`).join('');
    const draw = $id('evDraw');
    if (draw) draw.textContent = t('drawEventLeft', { n: left });
  }
  /* the deck button opens the modal instead of flipping straight away */
  document.addEventListener('click', (e) => {
    const deck = e.target.closest('#deckEvent');
    if (!deck || deck.disabled) return;
    e.stopPropagation();
    renderEventFan();
    open('eventDeckOverlay');
  }, true);
  const drawBtn = $id('evDraw');
  if (drawBtn) {
    drawBtn.addEventListener('click', () => {
      close('eventDeckOverlay');
      if (typeof G !== 'undefined' && G.phase === 'weather' && G.keeper === 0 && !G.busy) flipEvent(false);
    });
  }

  /* ---------- settings ---------- */
  const sMusic = $id('setMusic');
  const sSfx = $id('setSfx');
  const sMode = $id('setMode');
  const playBtn = $id('playBtn');
  function paintPrefs() {
    if (sMusic) sMusic.setAttribute('aria-checked', String(!!prefs.music));
    if (sSfx) sSfx.setAttribute('aria-checked', String(!!prefs.sfx));
    if (sMode) sMode.value = prefs.mode === 'duo' ? 'duo' : 'bot';
    if (playBtn) playBtn.dataset.mode = prefs.mode === 'duo' ? 'duo' : 'bot';
  }
  paintPrefs();
  if (sMusic) sMusic.addEventListener('click', () => {
    prefs.music = !prefs.music; savePrefs(); paintPrefs(); musicOn(prefs.music);
  });
  if (sSfx) sSfx.addEventListener('click', () => {
    prefs.sfx = !prefs.sfx; savePrefs(); paintPrefs();
    if (prefs.sfx) blip(700, 0.07, 'sine', 0.04);
  });
  if (sMode) sMode.addEventListener('change', () => {
    prefs.mode = sMode.value === 'duo' ? 'duo' : 'bot'; savePrefs(); paintPrefs();
  });
  const newGame = $id('setNewGame');
  if (newGame) newGame.addEventListener('click', () => {
    close('settingsOverlay');
    if (typeof startGame === 'function') {
      const sc = $id('startScreen'); if (sc) sc.hidden = true;
      startGame(prefs.mode);
    }
  });
  const gear = $id('settingsBtn');
  if (gear) gear.addEventListener('click', () => open('settingsOverlay'));
  const menuSettings = $id('menuSettings');
  if (menuSettings) menuSettings.addEventListener('click', () => open('settingsOverlay'));

  /* ---------- language change: repaint everything that was built in JS ---------- */
  let currentTier = 'all';
  window.onLangChange = () => {
    if (typeof G !== 'undefined' && G.players && G.players.length) {
      if (typeof setPlayerNames === 'function') setPlayerNames();
      if (typeof renderAll === 'function') renderAll();
      const sc = $id('scoreOverlay');
      if (sc && !sc.hidden && typeof showScore === 'function') showScore();
    }
    const lib = $id('libraryOverlay');
    if (lib && !lib.hidden) renderLibrary(currentTier);
    const ev = $id('eventDeckOverlay');
    if (ev && !ev.hidden) renderEventFan();
    const det = $id('detailsOverlay');
    if (det && !det.hidden && det.dataset.card && typeof CARDS !== 'undefined') {
      openDetails(det.dataset.card);
    }
    const eb = $id('evDraw');
    if (eb && $id('eventDeckOverlay') && $id('eventDeckOverlay').hidden) eb.textContent = t('drawEvent');
  };

  /* ---------- escape closes the top panel ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    ['detailsOverlay', 'libraryOverlay', 'howtoOverlay', 'eventDeckOverlay', 'settingsOverlay']
      .forEach((id) => close(id));
  });
})();
