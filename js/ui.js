/* SAVANNA WEB — interface */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const dom = {
  hud: $('#hud'),
  phasebar: $('#phasebar'),
  roundNum: $('#roundNum'),
  boards: { 0: $('#board0'), 1: $('#board1') },
  center: $('#center'),
  dock: $('#dock'),
  dockTitle: $('#dockTitle'),
  dockSub: $('#dockSub'),
  dockHint: $('#dockHint'),
  actionBtn: $('#actionBtn'),
  hand: $('#hand'),
  tabs: $('#bgtabs'),
  toasts: $('#toasts'),
  start: $('#startScreen'),
  rules: $('#rulesOverlay'),
  event: $('#eventOverlay'),
  eventCard: $('#eventCard'),
  score: $('#scoreOverlay'),
  scoreCard: $('#scoreCard'),
  card: $('#cardOverlay'),
  cardBody: $('#cardBody'),
  log: $('#log'),
};

const seenCards = new Set();
let manualShow = null;
let lastFocus = null;

/* ============ helpers ============ */

function cardVars(tier) {
  const t = TIERS[tier];
  return `--tier:${t.color};--tier-deep:${t.deep};--tier-tint:${t.tint};--tier-line:${t.line}`;
}

function pointsOf(card) {
  return TIERS[CARDS[card.id].tier].points + (card.bonus || 0);
}

function eatsText(d) {
  if (d.tier === 'producer') return d.eatsLabel || 'Sunlight & soil';
  if (d.exempt) return d.eatsLabel || 'Carrion';
  return d.eats.map((id) => CARDS[id].name).join(', ');
}

function eatenByText(d) {
  if (!d.eatenBy.length) return 'Nothing eats it';
  return d.eatenBy.map((id) => CARDS[id].name).join(', ');
}

/* ============ card ============ */

function cardHTML(card, opts = {}) {
  const d = CARDS[card.id];
  const size = opts.size || 'board';
  const cls = ['card', `card--${size}`];
  if (opts.selected) cls.push('is-selected');
  if (opts.dim) cls.push('is-dim');
  if (!seenCards.has(card.uid)) {
    cls.push('is-new');
    seenCards.add(card.uid);
  }
  return `
    <article class="${cls.join(' ')}" style="${cardVars(d.tier)}"
             data-uid="${card.uid}" data-id="${card.id}" data-tier="${d.tier}"
             role="button" tabindex="0" aria-label="${d.name}, ${pointsOf(card)} points">
      <div class="card-band">
        <span class="card-cat">${TIERS[d.tier].band}</span>
        <span class="card-pts">${pointsOf(card)}</span>
      </div>
      <div class="card-art">
        <img src="${d.img}" alt="${d.name}" loading="eager" decoding="async">
      </div>
      <div class="card-body">
        <h3 class="card-name">${d.name}</h3>
        <p class="card-sci">${d.sci}</p>
        <div class="card-facts">
          <div class="fact"><span>Eats</span><p>${eatsText(d)}</p></div>
          <div class="fact"><span>Eaten by</span><p>${eatenByText(d)}</p></div>
        </div>
      </div>
    </article>`;
}

/* ============ board ============ */

function rowState(pi, tier) {
  const p = G.players[pi];
  if (!p) return '';
  if (G.pendingRemoval && G.pendingRemoval.pi === pi && G.pendingRemoval.tier === tier) return 'is-victim';
  if (G.phase === 'grow' && G.activePlayer === pi && p.isHuman && G.selected) {
    const card = p.hand.find((c) => c.uid === G.selected);
    if (card && CARDS[card.id].tier === tier && canPlay(pi, card)) return 'is-target';
  }
  return '';
}

function rowHTML(pi, tier) {
  const t = TIERS[tier];
  const cards = G.players[pi].board[tier];
  const state = rowState(pi, tier);
  return `
    <div class="row ${state}" data-tier="${tier}" data-pi="${pi}" style="${cardVars(tier)}">
      <div class="row-tag">
        <span class="row-name"><span class="rn-full">${t.en}</span><span class="rn-short">${t.short}</span></span>
        <em class="row-pts">${t.points} ${t.points === 1 ? 'point' : 'points'}</em>
      </div>
      <div class="row-slot" data-watermark="${t.label}">
        ${cards.map((c) => cardHTML(c, { size: 'board' })).join('')}
        <span class="row-ghost">${state === 'is-victim' ? 'Choose one to lose' : 'Place here'}</span>
      </div>
    </div>`;
}

function boardHTML(pi) {
  const p = G.players[pi];
  if (!p) return '';
  const pts = computeScore(pi);
  const active = G.phase === 'grow' && G.activePlayer === pi;
  const keeper = G.keeper === pi && !G.finished;
  return `
    <div class="board-inner">
      <div class="board-head">
        <span class="p-avatar">${p.name.trim().charAt(0).toUpperCase()}</span>
        <span class="p-name">${p.name}</span>
        ${keeper ? '<span class="p-badge">Keeper</span>' : ''}
        ${active ? '<span class="p-badge p-badge--turn">Playing</span>' : ''}
        <span class="p-meta">${pts.count} cards · ${pts.base} pts</span>
      </div>
      <div class="rows">
        ${ROW_ORDER.map((t) => rowHTML(pi, t)).join('')}
      </div>
    </div>`;
}

/* ============ center ============ */

function centerHTML() {
  const ev = G.event;
  const showEvent = ev && (G.phase === 'weather' || G.phase === 'cascade') && G.eventApplied;
  return `
    <div class="decks">
      <div class="deck deck--main">
        <div class="deck-face">
          <span class="deck-mark">SW</span>
          <span class="deck-label">Savanna<br>web</span>
        </div>
        <span class="deck-count">${G.deck.length}</span>
      </div>
      <div class="deck deck--event">
        <div class="deck-face">
          <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="7" fill="currentColor" opacity=".9"/><path d="M4 32c4-3 8 3 12 0s8 3 12 0 8 3 8 0" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M4 38c4-3 8 3 12 0s8 3 12 0 8 3 8 0" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>
          <span class="deck-label">Event<br>deck</span>
        </div>
        <span class="deck-count">${G.eventDeck.length}</span>
      </div>
    </div>
    <div class="center-event ${showEvent ? 'is-live' : ''}">
      ${showEvent
        ? `<span class="ce-icon" style="color:${ev.accent}">${ev.icon}</span><b>${ev.name}</b><i>Round ${G.round}</i>`
        : `<span class="ce-empty">The event deck<br>waits for the keeper</span>`}
    </div>`;
}

/* ============ hand ============ */

function handHTML() {
  const pi = G.activePlayer === 1 ? 1 : 0;
  const p = G.players[pi] || G.players[0];
  if (!p) return '';
  if (p.isBot) return '<div class="hand-empty">The rival is playing its turn…</div>';
  if (!p.hand.length) return '<div class="hand-empty">No cards in hand. End the turn and draw next round.</div>';
  const canAct = G.phase === 'grow' && G.activePlayer === pi && !G.busy && !G.finished;
  return p.hand.map((c) => cardHTML(c, {
    size: 'hand',
    selected: G.selected === c.uid,
    dim: canAct && !canPlay(pi, c),
  })).join('');
}

/* ============ dock ============ */

function dockState() {
  const pi = G.activePlayer === 1 ? 1 : 0;
  const p = G.players[pi] || G.players[0];
  const whose = G.mode === 'duo' ? `${p.name}'s hand` : 'Your hand';
  if (G.finished) {
    return { title: 'Game over', sub: '', hint: 'Six rounds played', action: 'See the score', enabled: true, act: 'score' };
  }
  if (G.pendingRemoval) {
    return {
      title: 'Weather damage',
      sub: '',
      hint: `Tap one of your ${TIERS[G.pendingRemoval.tier].en.toLowerCase()} to lose it`,
      action: '', enabled: false, act: 'none',
    };
  }
  if (G.phase === 'grow') {
    if (p && p.isBot) {
      return { title: 'Rival is playing', sub: '', hint: 'Watch its board fill up', action: '', enabled: false, act: 'none' };
    }
    return {
      title: whose,
      sub: `${p.hand.length} cards · ${G.playsLeft} play${G.playsLeft === 1 ? '' : 's'} left`,
      hint: G.selected ? 'Now tap the row this card belongs to' : 'Pick a card, then tap its row',
      action: 'End turn',
      enabled: true,
      act: 'end',
    };
  }
  if (G.phase === 'weather') {
    const keeper = G.players[G.keeper];
    if (keeper && keeper.isBot) {
      return { title: 'Weather', sub: '', hint: 'The rival flips the event card', action: '', enabled: false, act: 'none' };
    }
    return { title: 'Weather', sub: '', hint: 'Flip the event card for this round', action: 'Flip event', enabled: true, act: 'flip' };
  }
  if (G.phase === 'cascade') {
    return { title: 'Cascade', sub: '', hint: 'Anything without food is dying out', action: '', enabled: false, act: 'none' };
  }
  return { title: whose, sub: '', hint: '', action: '', enabled: false, act: 'none' };
}

/* ============ render ============ */

function render() {
  if (!G.started) return;
  const show = G.pendingRemoval ? G.pendingRemoval.pi
    : (G.phase === 'grow' ? Math.max(G.activePlayer, 0) : G.focus);
  if (show !== lastFocus) { manualShow = null; lastFocus = show; }
  const shownBoard = manualShow !== null ? manualShow : show;

  document.body.dataset.show = String(shownBoard);
  document.body.dataset.phase = G.phase;

  // phase rail
  const order = ['grow', 'weather', 'cascade'];
  const activeIdx = order.indexOf(G.phase);
  $$('.ph', dom.phasebar).forEach((el, i) => {
    el.classList.toggle('is-active', i === activeIdx && G.phase !== 'score');
    el.classList.toggle('is-done', G.phase === 'score' ? true : i < activeIdx);
  });
  dom.roundNum.textContent = G.finished ? '6' : G.round;

  dom.boards[0].innerHTML = boardHTML(0);
  dom.boards[1].innerHTML = boardHTML(1);
  dom.boards[0].dataset.pi = '0';
  dom.boards[1].dataset.pi = '1';
  dom.center.innerHTML = centerHTML();

  dom.hand.innerHTML = handHTML();

  const st = dockState();
  dom.dockTitle.textContent = st.title;
  dom.dockSub.textContent = st.sub;
  dom.dockHint.textContent = st.hint;
  dom.actionBtn.textContent = st.action;
  dom.actionBtn.dataset.act = st.act;
  dom.actionBtn.disabled = !st.enabled;
  dom.actionBtn.classList.toggle('is-hidden', !st.action);

  // tabs
  [0, 1].forEach((pi) => {
    const tab = $(`.bgtab[data-board="${pi}"]`, dom.tabs);
    if (!tab) return;
    const p = G.players[pi];
    const pts = computeScore(pi);
    $('.tab-name', tab).textContent = pi === 0 ? 'Your board' : (p && p.isBot ? 'Rival' : p.name);
    $('.tab-count', tab).textContent = `${pts.count} · ${pts.base} pts`;
    tab.classList.toggle('is-on', pi === shownBoard);
    tab.classList.toggle('is-turn', G.phase === 'grow' && G.activePlayer === pi);
  });

  // log
  if (dom.log) {
    dom.log.innerHTML = G.log.slice(0, 40).map((l) => `<li class="log-${l.kind}">${l.text}</li>`).join('');
  }

  // event overlay
  const showEvent = G.phase === 'weather' && G.event && !G.eventApplied;
  dom.event.hidden = !showEvent;
  if (showEvent) renderEventCard();
  if (!showEvent && G.phase !== 'weather') dom.event.hidden = true;

  // score overlay visibility handled by showScore/closeScore
  document.body.dataset.busy = G.busy ? '1' : '0';
}

/* ============ event card ============ */

function renderEventCard() {
  const ev = G.event;
  dom.eventCard.style.setProperty('--accent', ev.accent);
  dom.eventCard.innerHTML = `
    <div class="event-top">
      <span>Weather event</span>
      <span>Round ${G.round} / 6</span>
    </div>
    <div class="event-icon">${ev.icon}</div>
    <h2 class="event-title">${ev.name}</h2>
    <p class="event-rule">${ev.rule}</p>
    <div class="event-why">
      <h4>Why it matters</h4>
      <p>${ev.why}</p>
    </div>
    <button class="btn btn-primary btn-block" id="eventApply" ${G.busy ? 'disabled' : ''}>
      ${G.busy ? 'The rival is flipping…' : 'Apply to both boards'}
    </button>`;
}

/* ============ score ============ */

function scoreColumn(s, pi) {
  const best = G.scores ? Math.max(...G.scores.map((x) => x.total)) : 0;
  const tie = G.scores ? G.scores[0].total === G.scores[1].total : false;
  const win = s.total >= best && !tie;
  const pills = s.alive.slice(0, 10).map((id) => {
    const d = CARDS[id];
    return `<span class="pill" style="${cardVars(d.tier)}"><i></i>${d.name}</span>`;
  }).join('');
  return `
    <div class="score-col ${win ? 'is-winner' : ''}">
      <header class="score-head">
        <span class="score-who">${s.name}</span>
        ${win ? '<span class="score-crown" title="Winner">♛</span>' : ''}
        <span class="score-sum"><span>Total</span><b data-count="${s.total}">0</b></span>
      </header>
      <ul class="score-lines">
        <li><span>Cards standing <i>(${s.count})</i></span><b>${s.base}</b></li>
        <li class="${s.chainBonus ? 'is-on' : ''}"><span>Full web bonus</span><b>+${s.chainBonus}</b></li>
        <li class="${s.recyclerBonus ? 'is-on' : ''}"><span>Recycler bonus</span><b>+${s.recyclerBonus}</b></li>
      </ul>
      <div class="score-note">
        <span class="score-note-label">${s.count ? 'Still standing' : 'Nothing left standing'}</span>
        <div class="pills">${pills || '<em>The weather took everything.</em>'}</div>
      </div>
      <p class="score-lost">${s.lost.length} card${s.lost.length === 1 ? '' : 's'} lost to the weather</p>
    </div>`;
}

function showScore() {
  const a = G.scores[0];
  const b = G.scores[1];
  const hold = (n) => (n === 'You' ? 'You hold the web' : `${n} holds the web`);
  let headline = 'A web, not a chain';
  if (a.total > b.total) headline = hold(a.name);
  else if (b.total > a.total) headline = hold(b.name);
  else headline = 'Dead even';
  dom.scoreCard.innerHTML = `
    <p class="score-eyebrow">After six rounds</p>
    <h2 class="score-title">${headline}</h2>
    <p class="score-lead">The same weather hit both boards. The one with more than one path to food is still standing.</p>
    <div class="score-grid">
      ${scoreColumn(a, 0)}
      ${scoreColumn(b, 1)}
    </div>
    <div class="score-actions">
      <button class="btn btn-primary" id="againBtn">Play again</button>
      <button class="btn btn-ghost" id="closeScoreBtn">Look at the board</button>
    </div>`;
  dom.score.hidden = false;
  requestAnimationFrame(() => {
    $$('[data-count]', dom.scoreCard).forEach((el) => countUp(el, Number(el.dataset.count)));
  });
}

function countUp(el, target) {
  if (window.__noanim) { el.textContent = String(target); return; }
  const start = performance.now();
  const dur = 900;
  const step = (t) => {
    const k = Math.min(1, (t - start) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = String(Math.round(target * eased));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ============ card detail ============ */

function showCardDetail(id) {
  const d = CARDS[id];
  dom.cardBody.innerHTML = `
    <div class="detail-card" style="${cardVars(d.tier)}">
      <div class="detail-band" >
        <span>${TIERS[d.tier].label}</span><span class="detail-pts">${TIERS[d.tier].points}</span>
      </div>
      <div class="detail-art"><img src="${d.img}" alt="${d.name}"></div>
      <div class="detail-body">
        <h3>${d.name}</h3>
        <p class="detail-sci">${d.sci}</p>
        <div class="detail-facts">
          <div><span>Eats</span><p>${eatsText(d)}</p></div>
          <div><span>Eaten by</span><p>${eatenByText(d)}</p></div>
        </div>
        <div class="detail-note"><span>Field note</span><p>${d.note}</p></div>
      </div>
    </div>`;
  dom.card.hidden = false;
}

/* ============ toasts ============ */

function toast(text, kind = '') {
  const el = document.createElement('div');
  el.className = `toast toast--${kind || 'plain'}`;
  el.textContent = text;
  dom.toasts.appendChild(el);
  setTimeout(() => el.classList.add('is-out'), 2200);
  setTimeout(() => el.remove(), 2800);
}

window.animateDeath = (pi, uid) => new Promise((resolve) => {
  const el = document.querySelector(`#board${pi} [data-uid="${uid}"]`);
  if (!el) { resolve(); return; }
  el.classList.add('is-dying');
  const x = document.createElement('span');
  x.className = 'card-x';
  x.textContent = '✕';
  el.appendChild(x);
  setTimeout(resolve, 640);
});

/* ============ events (clicks) ============ */

function act(name) {
  if (name === 'end') endGrowTurn();
  if (name === 'flip') applyEvent();
  if (name === 'score') { if (G.scores) showScore(); }
}

document.addEventListener('click', (e) => {
  const t = e.target;

  const tab = t.closest('.bgtab');
  if (tab) { manualShow = Number(tab.dataset.board); render(); return; }

  if (t.closest('#actionBtn')) { act($('#actionBtn').dataset.act); return; }

  if (t.closest('#eventApply')) { applyEvent(); return; }

  if (t.closest('#rulesBtn') || t.closest('#startRules')) { dom.rules.hidden = false; return; }
  if (t.closest('#rulesClose')) { dom.rules.hidden = true; return; }
  if (t.closest('#closeScoreBtn')) { dom.score.hidden = true; return; }
  if (t.closest('#againBtn')) { dom.score.hidden = true; dom.start.hidden = false; document.body.dataset.screen = 'start'; return; }
  if (t.closest('#cardClose')) { dom.card.hidden = true; return; }

  const modeBtn = t.closest('[data-mode]');
  if (modeBtn) {
    dom.start.hidden = true;
    document.body.dataset.screen = 'game';
    startGame(modeBtn.dataset.mode);
    return;
  }

  const row = t.closest('.row');
  if (row && !t.closest('.card')) {
    if (Number(row.dataset.pi) === G.activePlayer) placeSelected(row.dataset.tier);
    return;
  }

  const cardEl = t.closest('.card');
  if (cardEl) {
    const uid = cardEl.dataset.uid;
    const id = cardEl.dataset.id;
    const boardEl = cardEl.closest('.board');
    const pi = boardEl ? Number(boardEl.dataset.pi) : -1;
    if (G.pendingRemoval && G.pendingRemoval.pi === pi) {
      chooseRemoval(uid);
      return;
    }
    if (cardEl.closest('.hand')) {
      if (G.selected === uid) { showCardDetail(id); return; }
      selectCard(uid);
      return;
    }
    showCardDetail(id);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    dom.rules.hidden = true;
    dom.card.hidden = true;
    if (G.finished) dom.score.hidden = true;
  }
});

/* ============ boot ============ */

const params = new URLSearchParams(location.search);
let booted = false;

function injectState(kind) {
  dom.start.hidden = true;
  document.body.dataset.screen = 'game';
  startGame('bot', { p0: 'You', p1: 'Rival' });
  const put = (pi, ids) => ids.forEach((id) => {
    G.players[pi].board[CARDS[id].tier].push(makeCard(id));
  });
  put(0, ['grass', 'acacia', 'gazelle', 'zebra', 'hyena', 'cheetah', 'lion']);
  put(1, ['shrub', 'marula', 'gazelle', 'baboon', 'leopard']);
  G.players[0].hand = [makeCard('forbs'), makeCard('termite'), makeCard('wilddog'), makeCard('vulture')];
  G.players[1].hand = [makeCard('grass')];
  G.round = 3; G.phase = 'grow'; G.activePlayer = 0; G.keeper = 1; G.focus = 0;
  if (kind === 'event') {
    G.phase = 'weather'; G.activePlayer = -1; G.event = EVENTS[1]; G.eventApplied = false;
  }
  if (kind === 'score') {
    G.phase = 'score'; G.finished = true;
    G.scores = [computeScore(0), computeScore(1)];
    render();
    showScore();
    return;
  }
  render();
}

function boot() {
  if (booted) return;
  booted = true;
  window.render = render;
  window.showScore = showScore;
  if (params.get('state')) { injectState(params.get('state')); return; }
  if (params.get('demo')) {
    if (params.get('fast')) window.__speed = 0.04;
    dom.start.hidden = true;
    document.body.dataset.screen = 'game';
    startGame('bot', { p0: 'You', p1: 'Rival' });
    if (params.get('auto')) autoPlayRound();
    return;
  }
  render();
}

window.render = render;
window.showScore = showScore;
document.addEventListener('DOMContentLoaded', boot);
if (document.readyState !== 'loading') boot();
