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
  grow: 'phaseGrow', weather: 'phaseWeather', cascade: 'phaseCascade', score: 'phaseScore',
};

const PHASE_SUB = {
  grow: 'phaseGrowSub', weather: 'phaseWeatherSub', cascade: 'phaseCascadeSub', score: 'phaseScoreSub',
};

const TIER_LABEL = {
  producer: 'PRODUCER',
  primary: 'PRIMARY',
  secondary: 'SECONDARY',
  apex: 'APEX',
  recycler: 'RECYCLER',
};

const TIER_LABEL_AR = {
  producer: 'منتِج',
  primary: 'مستهلك أول',
  secondary: 'مستهلك ثانٍ',
  apex: 'مفترس أعلى',
  recycler: 'محلّل',
};

/* the row name and the short card label in the current language */
const tierName = (k) => pick(TIERS[k].en, TIERS[k].ar);
const tierLabel = (k) => pick(TIER_LABEL[k], TIER_LABEL_AR[k]);

/* ============ card rendering ============ */
function cardHTML(card, opts = {}) {
  const d = CARDS[card.id];
  const eats = d.tier === 'producer'
    ? t('sunlight')
    : d.exempt
      ? t('carrion')
      : joinList(d.eats.map((id) => CARDS[id].name));
  const eatenBy = d.eatenBy.length
    ? joinList(d.eatenBy.map((id) => CARDS[id].name))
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
        <span class="ct-tier">${tierLabel(d.tier)}</span>
        ${opts.selected ? `<span class="ct-active">${t('cardActive')}</span>` : ''}
        <span class="card-pts">${TIERS[d.tier].points + (card.bonus || 0)}</span>
      </div>
      <div class="card-art"><img src="${d.img}" alt="${d.name}" loading="lazy" /></div>
      <h4 class="card-name">${d.name}</h4>
      <div class="card-sci">${d.sci}</div>
      <dl class="card-facts">
        <div><dt>${t('eats')}</dt><dd>${eats}</dd></div>
        <div><dt>${t('eatenBy')}</dt><dd>${eatenBy}</dd></div>
        ${opts.full ? `<div><dt>${t('fact')}</dt><dd>${pick(d.skill, d.skillAr)}</dd></div>` : ''}
      </dl>
      ${opts.full ? `<p class="card-note">${pick(d.note, d.noteAr)}</p>` : ''}
      ${opts.starving ? `<span class="card-warn">${t('noFood')}</span>` : ''}
    </article>`;
}

/* ============ board ============ */
function rowHTML(pi, tier) {
  const tr = TIERS[tier];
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
        <span class="rl-en">${tierName(tier)}</span>
        <span class="rl-pts">${t(tr.points === 1 ? 'ptsEachOne' : 'ptsEach', { n: tr.points })}</span>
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
        <div class="hand-head">${t('botHand', { name: p.name })} <span class="hint">${t('cardsN', { n: p.hand.length })}</span></div>
        <div class="hand">
          ${p.hand.map(() => `<article class="card" style="background:linear-gradient(160deg,#2F6B3C,#25522F);border-color:#24462C">
             <div class="card-top" style="background:#24462C"><span>SAVANNA</span><span class="card-pts">?</span></div>
             <div class="card-art card-back" aria-hidden="true"><span>SAVANNA</span></div>
             <h4 class="card-name" style="color:#E7F0DF">${t('faceDown')}</h4>
             <div class="card-sci" style="color:#A9C4A2">${t('botCard')}</div>
           </article>`).join('')}
        </div>
      </div>`;
  }
  return `
    <div class="hand-wrap">
      <div class="hand-head">
        ${t('yourHand')} <span class="hint">${t('cardsN', { n: p.hand.length })}${isHumanTurn ? t('pickCard') : ''}</span>
      </div>
      <div class="hand">
        ${p.hand.length
          ? p.hand.map((c) => cardHTML(c, {
              selected: G.selected === c.uid,
              unplayable: !canPlay(pi, c) && isHumanTurn,
            })).join('')
          : `<span class="hand-empty">${t('noCards')}</span>`}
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
        <span class="keeper-badge">${t('keeper')}</span>
        ${['producer', 'primary', 'secondary', 'apex'].every((t) => p.board[t].length)
          ? `<span class="chain-badge">${t('fullChain')}</span>` : ''}
        <span class="pscore">${t('cardsOnBoard', { n: allBoardCards(pi).length })}</span>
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
        ? t('tabPlayer', { n: bpi + 1 })
        : (bpi === 0 ? t('tabYou') : t('tabOpp'));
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
  const lastTop = Math.round(topOf(lastFilled));
  /* want the newest filled row sitting on the bottom edge ... */
  const desired = Math.round(lastTop + rect(lastFilled).height - box.height);
  /* ... but only ever rest with a row header on the top edge, never a sliced card,
     and never scroll past the end (that would leave blank board under the last row) */
  const cap = Math.min(desired, maxScroll());
  let target = 0;
  [...rows.querySelectorAll('.row')].forEach((r) => {
    const c = Math.round(topOf(r));
    if (c <= cap + 1 && c > target) target = c;
  });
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
  el.phaseChip.textContent = t(ph);
  el.phaseChip.dataset.phase = G.phase;
  el.phaseAr.textContent = t(PHASE_SUB[G.phase] || PHASE_SUB.grow);
  el.roundChip.textContent = G.finished ? t('gameOver') : t('roundN', { n: G.round });
  el.deckCount.textContent = t('deckOrganisms', { n: G.deck.length });
  el.eventCount.textContent = t('deckEvents', { n: G.eventDeck.length });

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
      el.actionBtn.textContent = G.playsLeft > 0 ? t('endTurn') : t('done');
      el.actionBtn.disabled = G.busy;
      el.turnInfo.textContent = G.playsLeft > 0
        ? t(G.playsLeft === 1 ? 'turnPlayOne' : 'turnPlay', { name: G.players[G.activePlayer].name, n: G.playsLeft })
        : t('turnOver');
    } else {
      el.actionBtn.textContent = t('botPlaying');
      el.actionBtn.disabled = true;
      el.turnInfo.textContent = t('waitBot');
    }
  } else if (G.phase === 'weather') {
    if (G.keeper === 0) {
      el.actionBtn.textContent = t('flipEvent');
      el.actionBtn.disabled = G.busy;
      el.turnInfo.textContent = t('youKeeper');
      el.deckEvent.classList.add('pulse');
      el.deckEvent.disabled = G.busy;
    } else {
      el.actionBtn.textContent = t('keeperFlipping');
      el.actionBtn.disabled = true;
      el.turnInfo.textContent = t('isKeeper', { name: G.players[G.keeper].name });
    }
  } else if (G.phase === 'cascade') {
    el.actionBtn.textContent = t('cascadeRunning');
    el.actionBtn.disabled = true;
    el.turnInfo.textContent = t('cascadeHint');
  } else if (G.phase === 'score') {
    el.actionBtn.textContent = t('seeScore');
    el.turnInfo.textContent = t('allDone');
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
  el.eventTitle.textContent = pick(ev.name, ev.nameAr);
  el.eventRule.textContent = pick(ev.rule, ev.ruleAr);
  el.eventWhy.textContent = pick(ev.why, ev.whyAr);
  el.eventMeta.textContent = t('sharedDeck', { n: G.round });
  el.eventOverlay.hidden = false;
  el.eventApply.disabled = false;
  el.eventApply.textContent = t('next');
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
      <div class="win-badge">${tie ? t('tie') : (isWin ? t('winner') : '&nbsp;')}</div>
      <div class="score-name">${s.avatar} <b>${s.name}</b></div>
      <ul class="score-lines">
        <li><span>${t('survivingPoints')} <em>${t(s.count === 1 ? 'creatureOne' : 'creatureN', { n: s.count })}</em></span><b>${s.base}</b></li>
        <li class="${s.chainBonus ? 'on' : ''}"><span>${t('chainBonus')}</span><b>+${s.chainBonus || 0}</b></li>
        <li class="${s.recyclerBonus ? 'on' : ''}"><span>${t('recyclerBonus')}</span><b>+${s.recyclerBonus || 0}</b></li>
      </ul>
      <div class="score-totalrow"><span>${t('total')}</span><b class="score-total" data-value="${s.total}">${s.total}</b></div>
      <div class="score-cards">${s.cards.length ? thumbs(s.cards) : `<span class="score-none">${t('boardEmpty')}</span>`}</div>
    </div>`;
  let lesson;
  if (tie) lesson = t('lessonTie');
  else if (s0.tiers === s1.tiers) lesson = t('lessonRows');
  else lesson = t('lessonGap');
  return `
    <h2>${t('finalScore')}</h2>
    <p class="score-sub">${t('scoreSub')}</p>
    <div class="score-grid">
      ${col(s0, win === 0)}
      ${col(s1, win === 1)}
    </div>
    <div class="score-lesson"><b>${t('lessonLabel')}</b> ${lesson}</div>
    <div class="score-actions">
      <button class="primary-btn small" id="againBtn" type="button">${t('newGame')}</button>
      <button class="secondary-btn" id="homeBtn" type="button">${t('changeMode')}</button>
    </div>`;
}

/* ---- card inspector (click a card on the board) ---- */
function showInspector(card, pi, dying) {
  if (!el.inspector) return;
  if (el.inspector.parentElement !== document.body) document.body.appendChild(el.inspector);
  el.inspector.hidden = false;
  el.inspector.className = 'inspector' + (dying ? ' is-dying' : '');
  el.inspector.innerHTML = `
    <div class="insp-head">${dying ? t('dying') : G.players[pi].name}</div>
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
    unit.textContent = t('ptsUnit');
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
  logLine(t('logFinal', { n1: s0.name, s1: s0.total, n2: s1.name, s2: s1.total }), 'good');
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
  toast(t('deckToast', { n: G.deck.length }), '');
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
