/* SAVANNA WEB — game engine */

const ROUNDS = 6;
const HAND_SIZE = 4;
const PLAYS_PER_ROUND = 2;

const G = {
  mode: 'bot',
  players: [],
  deck: [],
  discard: [],
  eventDeck: [],
  round: 1,
  phase: 'grow',        // grow | weather | cascade | score
  keeper: 0,
  activePlayer: 0,
  playsLeft: PLAYS_PER_ROUND,
  selected: null,
  busy: false,
  finished: false,
  event: null,
  eventApplied: false,
  pendingRemoval: null, // { pi, tier, resolve }
  focus: 0,
  log: [],
  scores: null,
  started: false,
};

const SPEED = () => (window.__speed || 1);
const delay = (ms) => new Promise((r) => setTimeout(r, ms * SPEED()));
const rnd = (n) => Math.floor(Math.random() * n);
const paint = () => { if (typeof window.render === 'function') window.render(); };
const animateDeath = (pi, uid) => (typeof window.animateDeath === 'function'
  ? window.animateDeath(pi, uid) : Promise.resolve());

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uidSeq = 0;
function makeCard(id) {
  return { uid: 'c' + (++uidSeq), id, tier: CARDS[id].tier, bonus: 0 };
}

function buildDeck() {
  const cards = [];
  DECK_RECIPE.forEach(([id, n]) => {
    for (let i = 0; i < n; i++) cards.push(makeCard(id));
  });
  return shuffle(cards);
}

function emptyBoard() {
  return { producer: [], primary: [], secondary: [], apex: [], recycler: [] };
}

function allBoardCards(pi) {
  const out = [];
  ROW_ORDER.forEach((t) => out.push(...G.players[pi].board[t]));
  return out;
}

function boardCount(pi) {
  return allBoardCards(pi).length;
}

/* ---------- setup ---------- */

function startGame(mode = 'bot', opts = {}) {
  G.mode = mode;
  G.deck = buildDeck();
  G.discard = [];
  G.eventDeck = shuffle(EVENTS);
  G.round = 1;
  G.phase = 'grow';
  G.keeper = 0;
  G.activePlayer = 0;
  G.playsLeft = PLAYS_PER_ROUND;
  G.selected = null;
  G.busy = false;
  G.finished = false;
  G.event = null;
  G.eventApplied = false;
  G.pendingRemoval = null;
  G.focus = 0;
  G.log = [];
  G.scores = null;
  G.started = true;
  G.players = [
    {
      idx: 0,
      name: opts.p0 || (mode === 'bot' ? 'You' : 'Player 1'),
      isBot: false,
      isHuman: true,
      hand: [],
      board: emptyBoard(),
      lost: [],
    },
    {
      idx: 1,
      name: opts.p1 || (mode === 'bot' ? 'Rival' : 'Player 2'),
      isBot: mode === 'bot',
      isHuman: mode !== 'bot',
      hand: [],
      board: emptyBoard(),
      lost: [],
    },
  ];
  for (let i = 0; i < HAND_SIZE; i++) {
    drawCard(0);
    drawCard(1);
  }
  addLog(`Round 1 of ${ROUNDS}. The keeper flips one event card every round.`, 'event');
  addLog('Tap a card in your hand, then tap the row it belongs to.', '');
  paint();
  if (G.players[G.activePlayer].isBot) botGrow();
}

function drawCard(pi) {
  if (!G.deck.length) {
    if (!G.discard.length) return null;
    G.deck = shuffle(G.discard);
    G.discard = [];
  }
  const card = G.deck.pop();
  G.players[pi].hand.push(card);
  return card;
}

function ensureHand(pi) {
  let guard = 0;
  while (G.players[pi].hand.length < 2 && guard++ < 4) {
    if (!drawCard(pi)) break;
  }
}

function addLog(text, kind = '') {
  G.log.unshift({ text, kind });
  if (G.log.length > 80) G.log.pop();
}

/* ---------- rules helpers ---------- */

function hasFood(pi, card) {
  const data = CARDS[card.id];
  if (data.tier === 'producer') return true;
  if (data.exempt) return true;
  const board = allBoardCards(pi).filter((c) => c.uid !== card.uid);
  return board.some((c) => data.eats.includes(c.id));
}

function canPlay(pi, card) {
  const data = CARDS[card.id];
  if (data.tier === 'producer') return true;
  return hasFood(pi, card);
}

function foodLabel(card) {
  const data = CARDS[card.id];
  if (data.exempt) return 'carrion';
  if (!data.eats.length) return 'sunlight';
  return data.eats.map((id) => CARDS[id].name).join(', ');
}

/* ---------- GROW ---------- */

function selectCard(uid) {
  if (!G.started || G.busy || G.phase !== 'grow' || G.finished) return;
  const p = G.players[G.activePlayer];
  if (!p || !p.isHuman) return;
  if (!p.hand.some((c) => c.uid === uid)) return;
  G.selected = G.selected === uid ? null : uid;
  paint();
}

function placeSelected(tier) {
  if (!G.started || G.busy || G.phase !== 'grow' || G.finished) return;
  const pi = G.activePlayer;
  const p = G.players[pi];
  if (!p || !p.isHuman || !G.selected) return;
  const card = p.hand.find((c) => c.uid === G.selected);
  if (!card) return;
  const data = CARDS[card.id];

  if (data.tier !== tier) {
    toast(`That card belongs in the ${TIERS[data.tier].en.toLowerCase()} row`, 'bad');
    return;
  }
  if (!canPlay(pi, card)) {
    toast(`${data.name} needs ${foodLabel(card)} on the board first`, 'bad');
    return;
  }
  placeCard(pi, card);
}

function placeCard(pi, card) {
  const p = G.players[pi];
  const data = CARDS[card.id];
  p.hand = p.hand.filter((c) => c.uid !== card.uid);
  p.board[data.tier].push(card);
  G.selected = null;
  G.playsLeft -= 1;
  addLog(`${p.name} played ${data.name} in ${TIERS[data.tier].en.toLowerCase()} (+${TIERS[data.tier].points})`, '');
  paint();
  const playable = p.hand.filter((c) => canPlay(pi, c));
  if (G.playsLeft <= 0 || !playable.length) {
    setTimeout(endGrowTurn, 420);
  }
}

function endGrowTurn() {
  if (G.phase !== 'grow' || G.finished) return;
  G.selected = null;
  if (G.activePlayer === 0) {
    G.activePlayer = 1;
    G.playsLeft = PLAYS_PER_ROUND;
    ensureHand(1);
    G.focus = 1;
    paint();
    if (G.players[1].isBot) botGrow();
  } else {
    startWeather();
  }
}

async function botGrow() {
  G.busy = true;
  paint();
  await delay(620);
  const p = G.players[1];
  let plays = 0;
  while (plays < PLAYS_PER_ROUND && p.hand.length) {
    const playable = p.hand.filter((c) => canPlay(1, c));
    if (!playable.length) break;
    playable.sort((a, b) => botScore(b) - botScore(a));
    const card = playable[0];
    const data = CARDS[card.id];
    p.hand = p.hand.filter((c) => c.uid !== card.uid);
    p.board[data.tier].push(card);
    plays++;
    addLog(`${p.name} played ${data.name} in ${TIERS[data.tier].en.toLowerCase()} (+${TIERS[data.tier].points})`, '');
    paint();
    await delay(560);
  }
  if (!plays) {
    addLog(`${p.name} had nothing playable and passed`, '');
    paint();
  }
  G.busy = false;
  await delay(360);
  startWeather();
}

function botScore(card) {
  const data = CARDS[card.id];
  const p = G.players[1];
  let s = TIERS[data.tier].points;
  if (data.tier === 'producer' && p.board.producer.length === 0) s += 5;
  if (data.tier === 'producer' && p.board.producer.length === 1) s += 2;
  if (data.tier === 'primary' && p.board.primary.length === 0) s += 2;
  if (data.tier === 'secondary' && p.board.secondary.length === 0) s += 1;
  if (data.exempt && p.board.recycler.length === 0) s += 1;
  const eaters = allBoardCards(1).filter((c) => CARDS[c.id].eats.includes(card.id)).length;
  s += Math.min(eaters, 2) * 0.4;
  const feeders = data.eatenBy.filter((id) => p.board[CARDS[id].tier].some((c) => c.id === id)).length;
  s += Math.min(feeders, 2) * 0.5;
  return s;
}

/* ---------- WEATHER ---------- */

function startWeather() {
  if (G.finished) return;
  G.phase = 'weather';
  G.activePlayer = -1;
  G.selected = null;
  G.eventApplied = false;
  if (!G.eventDeck.length) G.eventDeck = shuffle(EVENTS);
  G.event = G.eventDeck.pop();
  addLog(`Round ${G.round}: the keeper (${G.players[G.keeper].name}) flips the event card.`, 'event');
  paint();
  if (G.players[G.keeper].isBot) {
    G.busy = true;
    paint();
    setTimeout(() => { G.busy = false; applyEvent(); }, 2200);
  }
}

function applyEvent() {
  if (G.phase !== 'weather' || G.eventApplied) return;
  G.eventApplied = true;
  applyEventFlow();
}

async function applyEventFlow() {
  const ev = G.event;
  G.phase = 'cascade';
  G.busy = true;
  paint();
  await delay(520);
  addLog(`Event: ${ev.name}`, 'event');

  if (ev.effect.addProducer) {
    for (const pi of [0, 1]) {
      const idx = G.deck.findIndex((c) => CARDS[c.id].tier === 'producer');
      if (idx === -1) continue;
      const card = G.deck.splice(idx, 1)[0];
      G.players[pi].board.producer.push(card);
      addLog(`First rains: ${G.players[pi].name} gained ${CARDS[card.id].name}`, 'good');
      G.focus = pi;
      paint();
      await delay(420);
    }
  }

  if (ev.effect.bonus) {
    Object.entries(ev.effect.bonus).forEach(([tier, n]) => {
      [0, 1].forEach((pi) => {
        G.players[pi].board[tier].forEach((c) => { c.bonus += n; });
      });
    });
    addLog('The event bonus went onto the cards already on the board', 'good');
    paint();
    await delay(420);
  }

  if (ev.effect.remove) {
    for (const [tier, n] of Object.entries(ev.effect.remove)) {
      for (let k = 0; k < n; k++) {
        for (const pi of [0, 1]) {
          const list = G.players[pi].board[tier];
          if (!list.length) continue;
          G.focus = pi;
          paint();
          let uid;
          if (G.players[pi].isHuman) {
            uid = await waitRemoval(pi, tier);
          } else {
            await delay(700);
            const sorted = [...list].sort((a, b) => dependency(pi, b.uid) - dependency(pi, a.uid));
            uid = sorted[0].uid;
          }
          if (!uid) continue;
          await killCard(pi, uid, `${ev.name} took`);
          await delay(260);
        }
      }
    }
  }

  await resolveCascade();
}

function dependency(pi, uid) {
  const card = allBoardCards(pi).find((c) => c.uid === uid);
  if (!card) return 0;
  return allBoardCards(pi).filter((c) => CARDS[c.id].eats.includes(card.id)).length;
}

function waitRemoval(pi, tier) {
  return new Promise((resolve) => {
    G.pendingRemoval = { pi, tier, resolve };
    paint();
  });
}

function chooseRemoval(uid) {
  if (!G.pendingRemoval) return;
  const { pi, tier, resolve } = G.pendingRemoval;
  const card = G.players[pi].board[tier].find((c) => c.uid === uid);
  if (!card) return;
  G.pendingRemoval = null;
  resolve(uid);
  paint();
}

async function killCard(pi, uid, reason = '') {
  const card = allBoardCards(pi).find((c) => c.uid === uid);
  if (!card) return;
  await animateDeath(pi, uid);
  const p = G.players[pi];
  ROW_ORDER.forEach((tier) => {
    p.board[tier] = p.board[tier].filter((c) => c.uid !== uid);
  });
  p.lost.push(card);
  const verb = reason ? `${reason} ${CARDS[card.id].name}` : `${CARDS[card.id].name} died`;
  addLog(`${verb} from ${p.name}'s board`, 'death');
  paint();
}

/* ---------- CASCADE ---------- */

async function resolveCascade() {
  G.phase = 'cascade';
  paint();
  await delay(300);
  let deaths = 0;
  let guard = 0;
  let found = true;
  while (found && guard++ < 30) {
    found = false;
    for (const pi of [0, 1]) {
      for (const tier of CASCADE_ORDER) {
        const list = [...G.players[pi].board[tier]];
        for (const card of list) {
          if (!G.players[pi].board[tier].some((c) => c.uid === card.uid)) continue;
          if (hasFood(pi, card)) continue;
          G.focus = pi;
          await killCard(pi, card.uid);
          addLog(`${CARDS[card.id].name} starved: no ${foodLabel(card)} left on ${G.players[pi].name}'s board`, 'death');
          deaths++;
          found = true;
          await delay(240);
        }
      }
    }
  }
  if (!deaths) {
    addLog('Cascade done: every creature found its food', 'good');
    toast('Every creature found its food', 'good');
  } else {
    addLog(`Cascade done: ${deaths} creature${deaths === 1 ? '' : 's'} died`, 'death');
  }
  G.busy = false;
  paint();
  await delay(560);
  endRound();
}

/* ---------- ROUND END ---------- */

function endRound() {
  [0, 1].forEach((pi) => drawCard(pi));
  if (G.round >= ROUNDS) {
    G.finished = true;
    G.phase = 'score';
    G.scores = [computeScore(0), computeScore(1)];
    paint();
    if (typeof window.showScore === 'function') window.showScore();
    return;
  }
  G.round += 1;
  G.keeper = G.keeper === 0 ? 1 : 0;
  G.phase = 'grow';
  G.activePlayer = 0;
  G.playsLeft = PLAYS_PER_ROUND;
  G.selected = null;
  G.event = null;
  G.busy = false;
  ensureHand(0);
  G.focus = 0;
  paint();
  addLog(`— Round ${G.round} — the keeper is now ${G.players[G.keeper].name}`, 'event');
  if (G.players[0].isBot) botGrow();
}

/* ---------- SCORE ---------- */

function computeScore(pi) {
  const p = G.players[pi];
  const b = p.board;
  let base = 0;
  let count = 0;
  const byTier = {};
  ROW_ORDER.forEach((tier) => {
    byTier[tier] = 0;
    b[tier].forEach((c) => {
      base += TIERS[tier].points + (c.bonus || 0);
      count++;
      byTier[tier] += 1;
    });
  });
  const chain = ['producer', 'primary', 'secondary', 'apex'].every((t) => b[t].length > 0);
  const recycler = b.recycler.length > 0;
  const chainBonus = chain ? 5 : 0;
  const recyclerBonus = recycler ? 2 : 0;
  return {
    name: p.name,
    base,
    count,
    byTier,
    chain,
    chainBonus,
    recycler,
    recyclerBonus,
    total: base + chainBonus + recyclerBonus,
    alive: allBoardCards(pi).map((c) => c.id),
    lost: p.lost.map((c) => c.id),
  };
}

/* ---------- autoplay (demo and testing) ---------- */

async function autoPlayRound() {
  let guard = 0;
  while (!G.finished && guard++ < 4000) {
    if (G.phase === 'grow' && G.activePlayer === 0 && !G.busy) {
      const p = G.players[0];
      const playable = p.hand.filter((c) => canPlay(0, c));
      if (playable.length && G.playsLeft > 0) {
        playable.sort((a, b) => TIERS[CARDS[b.id].tier].points - TIERS[CARDS[a.id].tier].points);
        const card = playable[0];
        G.selected = card.uid;
        placeCard(0, card);
      } else {
        endGrowTurn();
      }
    } else if (G.phase === 'weather' && !G.eventApplied) {
      applyEvent();
    } else if (G.pendingRemoval) {
      const { pi, tier } = G.pendingRemoval;
      const list = G.players[pi].board[tier];
      if (list.length) chooseRemoval(list[0].uid);
      else G.pendingRemoval = null;
    }
    await delay(window.__speed ? 5 : 30);
  }
}
