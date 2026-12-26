/* SAVANNA WEB — interface */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const el = {
  phaseChip: $('#phaseChip'),
  phaseAr: $('#phaseAr'),
  roundChip: $('#roundChip'),
  board0: $('#board0'),
  board1: $('#board1'),
  deckCount: $('#deckCount'),
  eventCount: $('#eventCount'),
  deckMain: $('#deckMain'),
  deckEvent: $('#deckEvent'),
  actionBtn: $('#actionBtn'),
  turnInfo: $('#turnInfo'),
  log: $('#log'),
  toasts: $('#toasts'),
  startScreen: $('#startScreen'),
  eventOverlay: $('#eventOverlay'),
  eventEmoji: $('#eventEmoji'),
  eventTitle: $('#eventTitle'),
  eventRule: $('#eventRule'),
  eventWhy: $('#eventWhy'),
  eventMeta: $('#eventMeta'),
  eventApply: $('#eventApply'),
  scoreOverlay: $('#scoreOverlay'),
  scoreCard: $('#scoreCard'),
  rulesOverlay: $('#rulesOverlay'),
  mobileTabs: $('#mobileTabs'),
  inspector: $('#inspector'),
};

const PHASES = {
  grow: { en: 'GROW', ar: 'Grow' },
  weather: { en: 'WEATHER', ar: 'Weather' },
  cascade: { en: 'CASCADE', ar: 'Cascade' },
  score: { en: 'SCORE', ar: 'Score' },
};

const TIER_LABEL = {
  producer: 'PRODUCER',
  primary: 'PRIMARY',
  secondary: 'SECONDARY',
  apex: 'APEX',
  recycler: 'RECYCLER',
};

/* ============ card rendering ============ */
function cardHTML(card, opts = {}) {
  const d = CARDS[card.id];
  const eats = d.tier === 'producer'
    ? 'Sunlight & soil'
    : d.exempt
      ? 'Carrion & remains'
      : d.eats.map((id) => CARDS[id].name).join(', ');
  const eatenBy = d.eatenBy.length
    ? d.eatenBy.map((id) => CARDS[id].name).join(', ')
    : '—';
  const classes = ['card', 'tier-' + d.tier];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (card.bonus) classes.push('bonus');
  if (opts.starving) classes.push('starving');
  if (opts.full) classes.push('card-full');
  return `
    <article class="${classes.join(' ')}" data-uid="${card.uid}" data-id="${card.id}"
             ${card.bonus ? `data-bonus="${card.bonus}"` : ''}>
      <div class="card-top">
        <span class="ct-tier">${TIER_LABEL[d.tier]}</span>
        ${opts.selected ? '<span class="ct-active">ACTIVE</span>' : ''}
        <span class="card-pts">${TIERS[d.tier].points + (card.bonus || 0)}</span>
      </div>
      <div class="card-art"><img src="${d.img}" alt="${d.name}" loading="lazy" /></div>
      <h4 class="card-name">${d.name}</h4>
      <div class="card-sci">${d.sci}</div>
      <dl class="card-facts">
        <div><dt>Eats</dt><dd>${eats}</dd></div>
        <div><dt>Eaten by</dt><dd>${eatenBy}</dd></div>
        ${opts.full ? `<div><dt>Fact</dt><dd>${d.skill}</dd></div>` : ''}
      </dl>
      ${opts.full ? `<p class="card-note">${d.note}</p>` : ''}
      ${opts.starving ? '<span class="card-warn">NO FOOD</span>' : ''}
    </article>`;
}

/* ============ board ============ */
function rowHTML(pi, tier) {
  const t = TIERS[tier];
  const cards = G.players[pi].board[tier];
  const p = G.players[pi];
  const selectedCard = G.selected ? p.hand.find((c) => c.uid === G.selected) : null;
  const droppable = selectedCard && CARDS[selectedCard.id].tier === tier &&
    G.phase === 'grow' && G.activePlayer === pi && p.isHuman && canPlay(pi, selectedCard);
  const selecting = G.selected && G.phase === 'grow' && G.activePlayer === pi && p.isHuman;
  const blocked = selecting && !droppable;
  return `
    <div class="row tier-${tier} ${cards.length ? '' : 'is-empty'} ${droppable ? 'droppable' : ''} ${blocked ? 'row-blocked' : ''}" data-tier="${tier}" data-p="${pi}">
      <div class="row-label">
        <span class="rl-en">${t.en}</span>
        <span class="rl-pts">${t.points} ${t.points === 1 ? 'point' : 'points'} each</span>
      </div>
      <div class="slots ${cards.length ? '' : 'empty'}">
        ${cards.map((c) => cardHTML(c, { starving: G.phase === 'cascade' && !hasFood(pi, c) })).join('')}
        ${Array.from({ length: Math.max(0, 2 - cards.length) }, () => '<span class="ghost-slot" aria-hidden="true"></span>').join('')}
      </div>
    </div>`;
}

function handHTML(pi) {
  const p = G.players[pi];
  const active = G.phase === 'grow' && G.activePlayer === pi;
  const isHumanTurn = active && p.isHuman;
  if (p.isBot) {
    return `
      <div class="hand-wrap">
        <div class="hand-head">${p.name}'s hand <span class="hint">${p.hand.length} cards</span></div>
        <div class="hand">
          ${p.hand.map(() => `<article class="card" style="background:linear-gradient(160deg,#2F6B3C,#25522F);border-color:#24462C">
             <div class="card-top" style="background:#24462C"><span>SAVANNA</span><span class="card-pts">?</span></div>
             <div class="card-art card-back" aria-hidden="true"><span>SAVANNA</span></div>
             <h4 class="card-name" style="color:#E7F0DF">Face down</h4>
             <div class="card-sci" style="color:#A9C4A2">bot card</div>
           </article>`).join('')}
        </div>
      </div>`;
  }
  return `
    <div class="hand-wrap">
      <div class="hand-head">
        Your hand <span class="hint">${p.hand.length} cards${isHumanTurn ? ' — pick a card, then tap its row' : ''}</span>
      </div>
      <div class="hand">
        ${p.hand.length
          ? p.hand.map((c) => cardHTML(c, {
              selected: G.selected === c.uid,
              unplayable: !canPlay(pi, c) && isHumanTurn,
            })).join('')
          : '<span class="hand-empty">No cards in your hand</span>'}
      </div>
    </div>`;
}

function boardHTML(pi) {
  const p = G.players[pi];
  const active = G.phase === 'grow' && G.activePlayer === pi;
  const keeper = G.keeper === pi && !G.finished;
  return `
    <div class="board ${active ? 'is-active' : ''} ${keeper ? 'is-keeper' : ''}" data-p="${pi}">
      <div class="board-head">
        <span class="avatar">${p.avatar}</span>
        <span class="pname">${p.name}${keeper ? '<svg class="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4 3 5-6 5 6 4-3-2 11H5L3 8z" fill="currentColor"/></svg>' : ''}</span>
        <span class="keeper-badge">KEEPER</span>
        ${['producer', 'primary', 'secondary', 'apex'].every((t) => p.board[t].length)
          ? '<span class="chain-badge">FULL CHAIN +5</span>' : ''}
        <span class="pscore">${allBoardCards(pi).length} cards on the board</span>
      </div>
      <div class="rows">
        ${ROW_ORDER.map((t) => rowHTML(pi, t)).join('')}
      </div>
      ${handHTML(pi)}
    </div>`;
}

/* ============ full render ============ */
let mobileShow = null;
let lastActive = null;

function syncMobileView() {
  if (G.activePlayer !== lastActive) { lastActive = G.activePlayer; mobileShow = null; }
  const pi = mobileShow !== null
    ? mobileShow
    : (G.phase === 'grow' ? G.activePlayer : G.keeper);
  document.body.dataset.showBoard = String(pi);
  if (el.mobileTabs) {
    $$('.mtab', el.mobileTabs).forEach((b) => {
      const bpi = Number(b.dataset.board);
      b.textContent = G.mode === 'duo'
        ? `PLAYER ${bpi + 1}`
        : (bpi === 0 ? 'YOUR BOARD' : 'OPPONENT');
      b.classList.toggle('on', bpi === pi);
    });
  }
}


/* mobile: keep the rows that hold cards in view inside the board's scroll area */
function revealRowsWithCards() {
  if (window.innerWidth > 720) return;
  const pi = Number(document.body.dataset.showBoard || 0);
  const rows = document.querySelector(`#board${pi} .rows`);
  if (!rows) return;
  rows.style.paddingBottom = '';
  const filled = [...rows.querySelectorAll('.row')].filter((r) => r.querySelector('.slots:not(.empty)'));
  if (!filled.length) {
    rows.scrollTop = 0;
    rows.classList.remove('is-scrolled');
    return;
  }
  const box = rows.getBoundingClientRect();
  const rect = (e) => e.getBoundingClientRect();
  const topOf = (e) => rows.scrollTop + (rect(e).top - box.top);
  const maxScroll = () => rows.scrollHeight - rows.clientHeight;
  const lastFilled = filled[filled.length - 1];
  /* where we want to end up: the newest filled row sits on the bottom edge */
  const desired = Math.round(topOf(lastFilled) + rect(lastFilled).height - box.height);
  /* but always rest on a row header, so no card text is ever cut at the top edge */
  let target = 0;
  let bestDist = Infinity;
  const snapPoints = [0];
  rows.querySelectorAll('.row').forEach((r) => snapPoints.push(Math.round(topOf(r))));
  snapPoints.forEach((c) => {
    const d = Math.abs(c - desired);
    if (d < bestDist || (d === bestDist && c > target)) { bestDist = d; target = c; }
  });
  if (target < 0) target = 0;
  /* if that point cannot be reached, open just enough room below the last row */
  if (target > maxScroll() + 1) rows.style.paddingBottom = Math.ceil(target - maxScroll() + 2) + 'px';
  rows.scrollTop = target;
  rows.classList.toggle('is-scrolled', rows.scrollTop > 2);
}

document.addEventListener('scroll', (e) => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('rows')) t.classList.toggle('is-scrolled', t.scrollTop > 2);
}, true);

function renderAll() {
  el.board0.innerHTML = boardHTML(0);
  el.board1.innerHTML = boardHTML(1);
  syncMobileView();
  revealRowsWithCards();
  requestAnimationFrame(revealRowsWithCards);

  const ph = PHASES[G.phase] || PHASES.grow;
  el.phaseChip.textContent = ph.en;
  el.phaseChip.dataset.phase = G.phase;
  el.phaseAr.textContent = ph.ar;
  el.roundChip.textContent = G.finished ? 'GAME OVER' : `ROUND ${G.round} / ${ROUNDS}`;
  el.deckCount.textContent = `ORGANISMS · ${G.deck.length}`;
  el.eventCount.textContent = `EVENTS · ${G.eventDeck.length}`;

  // action button
  const p0 = G.players[0];
  const keeperIsBot = G.players[G.keeper] && G.players[G.keeper].isBot;
  el.actionBtn.disabled = false;
  el.actionBtn.style.display = '';
  el.deckEvent.classList.remove('pulse');
  el.deckEvent.disabled = G.busy;   // always browsable; the draw button only flips when it is your flip

  if (G.phase === 'grow') {
    const humanTurn = !G.players[G.activePlayer].isBot;
    if (humanTurn) {
      el.actionBtn.textContent = G.playsLeft > 0 ? 'End my turn' : 'Done';
      el.actionBtn.disabled = G.busy;
      el.turnInfo.textContent = G.playsLeft > 0
        ? `${G.players[G.activePlayer].name}: play ${G.playsLeft} card${G.playsLeft === 1 ? '' : 's'} from your hand`
        : 'Turn over';
    } else {
      el.actionBtn.textContent = 'Bot is playing...';
      el.actionBtn.disabled = true;
      el.turnInfo.textContent = 'Waiting for the bot to play its cards';
    }
  } else if (G.phase === 'weather') {
    if (G.keeper === 0) {
      el.actionBtn.textContent = 'Flip the event card';
      el.actionBtn.disabled = G.busy;
      el.turnInfo.textContent = 'You are the keeper: flip the event';
      el.deckEvent.classList.add('pulse');
      el.deckEvent.disabled = G.busy;
    } else {
      el.actionBtn.textContent = 'The keeper is flipping...';
      el.actionBtn.disabled = true;
      el.turnInfo.textContent = `${G.players[G.keeper].name} is the keeper`;
    }
  } else if (G.phase === 'cascade') {
    el.actionBtn.textContent = 'Cascade running...';
    el.actionBtn.disabled = true;
    el.turnInfo.textContent = 'Any creature with no food dies — and the death climbs upward';
  } else if (G.phase === 'score') {
    el.actionBtn.textContent = 'See the score';
    el.turnInfo.textContent = 'All 6 rounds are done';
  }
}

/* ============ log ============ */
function logLine(html, cls = '') {
  const div = document.createElement('div');
  div.className = 'log-line ' + cls;
  div.innerHTML = html;
  el.log.insertBefore(div, el.log.firstChild);
  el.log.scrollLeft = 0;
  while (el.log.children.length > 40) el.log.removeChild(el.log.lastChild);
}

function clearLog() {
  el.log.innerHTML = '';
}

function toast(msg, kind = '') {
  // on a phone the message goes into the round log, so it never covers a tab, card or button
  if (window.innerWidth <= 720 && el.log) {
    const line = document.createElement('div');
    line.className = 'log-line toast-line ' + (kind || 'good');
    line.textContent = msg;
    el.log.querySelectorAll('.toast-line').forEach((n) => n.remove());
    el.log.insertBefore(line, el.log.firstChild);
    el.log.scrollLeft = 0;
    setTimeout(() => line.remove(), 2600);
    return;
  }
  const t = document.createElement('div');
  while (el.toasts.firstChild) el.toasts.removeChild(el.toasts.firstChild);
  t.className = 'toast ' + kind;
  t.textContent = msg;
  el.toasts.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .3s ease, transform .3s ease';
    t.style.opacity = '0';
    t.style.transform = 'translateY(-6px)';
    setTimeout(() => t.remove(), 320);
  }, 2100);
}

/* ============ event ============ */
function showEventCard(ev) {
  el.eventEmoji.innerHTML = ev.icon || '';
  el.eventTitle.textContent = ev.name;
  el.eventRule.textContent = ev.rule;
  el.eventWhy.textContent = ev.why;
  el.eventMeta.textContent = `SHARED DECK · round ${G.round} of ${ROUNDS}`;
  el.eventOverlay.hidden = false;
  el.eventApply.disabled = false;
  if (G.players[G.keeper].isBot) el.eventApply.textContent = 'NEXT';
  else el.eventApply.textContent = 'NEXT';
}

function hideEventCard() {
  el.eventOverlay.hidden = true;
}

/* ============ score ============ */
function scoreHTML() {
  const s0 = computeScore(0);
  const s1 = computeScore(1);
  const tie = s0.total === s1.total;
  const win = tie ? (s0.count >= s1.count ? 0 : 1) : (s0.total > s1.total ? 0 : 1);
  const thumbs = (cards) => cards.map((c) => {
    const d = CARDS[c.id];
    return `<span class="thumb tier-${d.tier}" title="${d.name} · ${TIERS[d.tier].points + (c.bonus || 0)} pts">
      <img src="${d.img}" alt="${d.name}" loading="lazy" /><i>${TIERS[d.tier].points + (c.bonus || 0)}</i></span>`;
  }).join('');
  const col = (s, isWin) => `
    <div class="score-col ${isWin ? 'win' : 'lose'}">
      <div class="win-badge">${tie ? 'TIE' : (isWin ? 'WINNER' : '&nbsp;')}</div>
      <div class="score-name">${s.avatar} <b>${s.name}</b></div>
      <ul class="score-lines">
        <li><span>Surviving points <em>${s.count} creature${s.count === 1 ? '' : 's'}</em></span><b>${s.base}</b></li>
        <li class="${s.chainBonus ? 'on' : ''}"><span>Full chain bonus</span><b>+${s.chainBonus || 0}</b></li>
        <li class="${s.recyclerBonus ? 'on' : ''}"><span>Recycler bonus</span><b>+${s.recyclerBonus || 0}</b></li>
      </ul>
      <div class="score-totalrow"><span>TOTAL</span><b class="score-total" data-value="${s.total}">${s.total}</b></div>
      <div class="score-cards">${s.cards.length ? thumbs(s.cards) : '<span class="score-none">board empty</span>'}</div>
    </div>`;
  let lesson;
  if (tie) lesson = 'A tie. The same event hit both boards, and both webs held the same weight.';
  else if (s0.tiers === s1.tiers) lesson = 'Same rows standing, more creatures left: the wider web won.';
  else lesson = 'The gap is in the rows still standing. A web keeps a player upright after the same event that took the other one down.';
  return `
    <h2>Final score</h2>
    <p class="score-sub">6 rounds · the same events · two boards</p>
    <div class="score-grid">
      ${col(s0, win === 0)}
      ${col(s1, win === 1)}
    </div>
    <div class="score-lesson"><b>The lesson:</b> ${lesson}</div>
    <div class="score-actions">
      <button class="primary-btn small" id="againBtn" type="button">New game</button>
      <button class="secondary-btn" id="homeBtn" type="button">Change mode</button>
    </div>`;
}

/* ---- card inspector (click a card on the board) ---- */
function showInspector(card, pi, dying) {
  if (!el.inspector) return;
  if (el.inspector.parentElement !== document.body) document.body.appendChild(el.inspector);
  el.inspector.hidden = false;
  el.inspector.className = 'inspector' + (dying ? ' is-dying' : '');
  el.inspector.innerHTML = `
    <div class="insp-head">${dying ? 'NO FOOD · DIES' : G.players[pi].name}</div>
    ${dying ? '' : '<button class="insp-close" type="button" aria-label="Close">✕</button>'}
    ${cardHTML(card, { full: true })}
    ${dying ? '<span class="insp-x" aria-hidden="true"></span>' : ''}`;
}
function inspectCard(pi, uid) {
  const card = allBoardCards(pi).find((c) => c.uid === uid);
  if (!card) return;
  if (G.inspect === uid) { clearInspector(); return; }
  G.inspect = uid;
  showInspector(card, pi, false);
}
function clearInspector() {
  G.inspect = null;
  if (!el.inspector) return;
  el.inspector.hidden = true;
  el.inspector.innerHTML = '';
}
function showDyingCard(pi, card) { showInspector(card, pi, true); }
function clearDyingCard() { if (G.inspect) return; if (el.inspector) { el.inspector.hidden = true; el.inspector.innerHTML = ''; } }

function countUp(node, target, dur = 850) {
  if (!node) return;
  const start = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    node.textContent = String(Math.round(target * eased));
    if (k < 1) requestAnimationFrame(step);
    else node.textContent = String(target);
  };
  requestAnimationFrame(step);
}

function showScore() {
  el.scoreCard.innerHTML = scoreHTML();
  el.scoreOverlay.hidden = false;
  $$('.score-total').forEach((node) => {
    const target = Number(node.dataset.value || 0);
    node.innerHTML = '';
    const num = document.createElement('span');
    num.className = 'score-num';
    const unit = document.createElement('span');
    unit.className = 'score-unit';
    unit.textContent = ' pts';
    node.append(num, unit);
    countUp(num, target);
  });
  $('#againBtn').addEventListener('click', () => {
    el.scoreOverlay.hidden = true;
    startGame(G.mode);
  });
  $('#homeBtn').addEventListener('click', () => {
    el.scoreOverlay.hidden = true;
    el.startScreen.hidden = false;
  });
  const s0 = computeScore(0);
  const s1 = computeScore(1);
  logLine(`<b>Final score:</b> ${s0.name} ${s0.total} — ${s1.name} ${s1.total}`, 'good');
}

/* ============ start screen hero cards ============ */
function renderHeroCards() {
  const art = $('#startArt');
  if (!art) return;
  art.innerHTML = ['grass', 'gazelle', 'lion']
    .map((id) => `<div class="fan-card">${cardHTML({ uid: 'hero-' + id, id, bonus: 0 })}</div>`)
    .join('');
}
/* the start screen shows the painted savanna only: no fanned hero cards */

/* ============ events and interaction ============ */
document.addEventListener('click', (e) => {
  const cardEl = e.target.closest('.hand .card');
  if (cardEl) {
    selectCard(cardEl.dataset.uid);
    return;
  }
  const boardCardEl = e.target.closest('.board .slots .card');
  if (boardCardEl && !G.selected) {
    inspectCard(Number(boardCardEl.closest('.row').dataset.p), boardCardEl.dataset.uid);
    return;
  }
  if (e.target.closest('.inspector')) { clearInspector(); return; }
  const rowEl = e.target.closest('.row');
  if (rowEl) {
    tryPlace(Number(rowEl.dataset.p), rowEl.dataset.tier);
  }
});

el.actionBtn.addEventListener('click', () => {
  if (G.busy) return;
  if (G.phase === 'grow' && !G.players[G.activePlayer].isBot) {
    endPlayerGrow();
  } else if (G.phase === 'weather' && G.keeper === 0) {
    flipEvent(false);
  } else if (G.phase === 'score') {
    showScore();
  }
});

el.deckEvent.addEventListener('click', () => {
  if (G.busy) return;
  if (G.phase === 'weather' && G.keeper === 0) flipEvent(false);
});

el.eventApply.addEventListener('click', () => {
  if (G.players[G.keeper].isBot) return;
  applyEvent();
});

el.deckMain.addEventListener('click', () => {
  toast(`The shared deck holds ${G.deck.length} cards`, '');
});

if (el.mobileTabs) {
  el.mobileTabs.addEventListener('click', (e) => {
    const b = e.target.closest('.mtab');
    if (!b) return;
    mobileShow = Number(b.dataset.board);
    syncMobileView();
    revealRowsWithCards();
    requestAnimationFrame(revealRowsWithCards);
  });
}

$('#rulesBtn').addEventListener('click', () => { el.rulesOverlay.hidden = false; });
const startRulesLink = $('#startRules');
if (startRulesLink) startRulesLink.addEventListener('click', () => { el.rulesOverlay.hidden = false; });
$('#rulesClose').addEventListener('click', () => { el.rulesOverlay.hidden = true; });
el.rulesOverlay.addEventListener('click', (e) => {
  if (e.target === el.rulesOverlay) el.rulesOverlay.hidden = true;
});

$('#restartBtn').addEventListener('click', () => {
  el.startScreen.hidden = false;
  el.scoreOverlay.hidden = true;
  el.eventOverlay.hidden = true;
});

$$('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    el.startScreen.hidden = true;
    startGame(btn.dataset.mode);
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    el.rulesOverlay.hidden = true;
    if (G.phase === 'score') el.scoreOverlay.hidden = false;
  }
});

/* direct launch from the URL (for testing and sharing): index.html#bot or #duo */
(() => {
  const mode = (location.hash || '').replace('#', '');
  if (mode === 'bot' || mode === 'duo') {
    el.startScreen.hidden = true;
    startGame(mode);
  }
})();
