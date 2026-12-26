/* SAVANNA WEB — game logic */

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
  phase: 'grow',          // grow | weather | cascade | score
  keeper: 0,              // who flips the event
  activePlayer: 0,
  playsLeft: PLAYS_PER_ROUND,
  selected: null,
  busy: false,
  finished: false,
  lastEvent: null,
  lastEventLabel: '',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n) => Math.floor(Math.random() * n);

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

function startGame(mode) {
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
  G.lastEvent = null;
  G.lastEventLabel = '';
  G.players = [
    {
      name: mode === 'bot' ? 'You' : 'Player 1',
      avatar: mode === 'bot' ? 'Y' : '1',
      isBot: false,
      hand: [],
      board: emptyBoard(),
      isHuman: true,
    },
    {
      name: mode === 'bot' ? 'Bot' : 'Player 2',
      avatar: mode === 'bot' ? 'B' : '2',
      isBot: mode === 'bot',
      hand: [],
      board: emptyBoard(),
      isHuman: mode !== 'bot',
    },
  ];
  setPlayerNames();
  for (let i = 0; i < HAND_SIZE; i++) {
    drawCard(0);
    drawCard(1);
  }
  clearLog();
  logLine(t('logGameOn'), 'good');
  renderAll();
  if (G.players[G.activePlayer].isBot) scheduleBotGrow();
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

/* top the hand back up so the player can always play two cards */
function ensureHand(pi) {
  let guard = 0;
  while (G.players[pi].hand.length < 2 && guard++ < 4) {
    if (!drawCard(pi)) break;
  }
}

function boardCards(pi, tier) {
  return G.players[pi].board[tier];
}

function allBoardCards(pi) {
  const out = [];
  ROW_ORDER.forEach((t) => out.push(...G.players[pi].board[t]));
  return out;
}

/* does this card find its food on the player's board? */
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

function foodNames(card) {
  const data = CARDS[card.id];
  if (!data.eats.length) return pick('food', 'الغذاء');
  return joinOr(data.eats.map((id) => CARDS[id].name));
}

/* the two player names in the current language */
function setPlayerNames() {
  const duo = G.mode === 'duo';
  G.players[0].name = duo ? pick('Player 1', 'اللاعب 1') : pick('You', 'أنت');
  G.players[1].name = duo ? pick('Player 2', 'اللاعب 2') : pick('Bot', 'الخصم');
  G.players[0].avatar = duo ? '1' : pick('Y', 'أ');
  G.players[1].avatar = duo ? '2' : pick('B', 'خ');
}

/* ============ GROW ============ */
function selectCard(uid) {
  if (G.busy || G.phase !== 'grow') return;
  const p = G.players[G.activePlayer];
  if (!p.isHuman) return;
  if (!p.hand.some((c) => c.uid === uid)) return;
  G.selected = G.selected === uid ? null : uid;
  renderAll();
}

function tryPlace(pi, tier) {
  if (G.busy || G.phase !== 'grow') return;
  if (pi !== G.activePlayer) return;
  const p = G.players[pi];
  if (!p.isHuman) return;
  if (!G.selected) return;
  const card = p.hand.find((c) => c.uid === G.selected);
  if (!card) return;
  const data = CARDS[card.id];

  if (data.tier !== tier) {
    toast(t('toastWrongRow', { row: tierName(data.tier) }), 'bad');
    return;
  }
  if (!canPlay(pi, card)) {
    toast(t('toastNeeds', { card: data.name, food: foodNames(card) }), 'bad');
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
  logLine(t('logPlayedPts', { name: p.name, card: data.name, pts: TIERS[data.tier].points, row: tierName(data.tier) }), '');
  renderAll();
  afterPlay();
}

function afterPlay() {
  const p = G.players[G.activePlayer];
  const playable = p.hand.filter((c) => canPlay(G.activePlayer, c));
  if (G.playsLeft <= 0 || !p.hand.length || !playable.length) {
    endPlayerGrow();
    return;
  }
  renderAll();
}

function endPlayerGrow() {
  if (G.phase !== 'grow') return;
  G.selected = null;
  if (G.activePlayer === 0) {
    G.activePlayer = 1;
    G.playsLeft = PLAYS_PER_ROUND;
    ensureHand(1);
    renderAll();
    if (G.players[1].isBot) {
      scheduleBotGrow();
    } else {
      renderAll();
    }
  } else {
    startWeather();
  }
}

async function scheduleBotGrow() {
  G.busy = true;
  renderAll();
  await sleep(700);
  botGrow();
  G.busy = false;
}

async function botGrow() {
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
    logLine(t('logPlayed', { name: p.name, card: data.name, row: tierName(data.tier) }), '');
    renderAll();
    await sleep(650);
  }
  if (!plays) logLine(t('logPassed', { name: p.name }), '');
  await sleep(400);
  startWeather();
}

function botScore(card) {
  const data = CARDS[card.id];
  let s = data.points;
  const p = G.players[1];
  if (data.tier === 'producer' && p.board.producer.length === 0) s += 4;
  if (data.tier === 'primary' && p.board.primary.length === 0) s += 1.5;
  if (data.tier === 'apex' && p.board.primary.length === 0) s -= 1;
  if (data.exempt && p.board.recycler.length === 0) s += 0.5;
  // the bot likes a varied diet
  const eaters = allBoardCards(1).filter((c) => CARDS[c.id].eats.includes(card.id)).length;
  s += Math.min(eaters, 2) * 0.4;
  return s;
}

/* ============ WEATHER ============ */
function startWeather() {
  G.phase = 'weather';
  G.activePlayer = -1;
  G.selected = null;
  logLine(t('logRoundKeeper', { n: G.round, name: G.players[G.keeper].name }), 'event');
  renderAll();
  if (G.players[G.keeper].isBot) {
    G.busy = true;
    renderAll();
    setTimeout(() => {
      G.busy = false;
      flipEvent(true);
    }, 1100);
  }
}

function flipEvent(autoApply) {
  if (G.phase !== 'weather') return;
  if (!G.eventDeck.length) G.eventDeck = shuffle(EVENTS);
  const ev = G.eventDeck.pop();
  G.lastEvent = ev;
  G.lastEventLabel = ev.nameAr;
  showEventCard(ev);
  if (autoApply) {
    setTimeout(() => applyEvent(), 1800);
  }
}

async function applyEvent() {
  hideEventCard();
  const ev = G.lastEvent;
  if (!ev) return;
  G.phase = 'cascade';
  G.busy = true;
  renderAll();
  logLine(t('logEvent', { name: pick(ev.name, ev.nameAr) }), 'event');

  if (ev.effect.bonus) {
    Object.entries(ev.effect.bonus).forEach(([tier, n]) => {
      [0, 1].forEach((pi) => {
        G.players[pi].board[tier].forEach((c) => { c.bonus += n; });
      });
    });
    logLine(t('logBonus'), 'good');
  }

  if (ev.effect.addProducer) {
    for (let k = 0; k < ev.effect.addProducer; k++) {
      for (const pi of [0, 1]) {
        let idx = G.deck.findIndex((c) => CARDS[c.id].tier === 'producer');
        if (idx < 0) {
          if (G.discard.length) {
            G.deck = G.deck.concat(G.discard);
            G.discard = [];
            idx = G.deck.findIndex((c) => CARDS[c.id].tier === 'producer');
          }
        }
        if (idx < 0) { logLine(t('logNoProducers'), ''); continue; }
        const [card] = G.deck.splice(idx, 1);
        G.players[pi].board.producer.push(card);
        logLine(t('logPutProducer', { event: pick(ev.name, ev.nameAr), card: CARDS[card.id].name, name: G.players[pi].name }), 'good');
      }
    }
    renderAll();
    await sleep(420);
  }

  if (ev.effect.remove) {
    for (const [tier, n] of Object.entries(ev.effect.remove)) {
      for (let k = 0; k < n; k++) {
        for (const pi of [0, 1]) {
          const list = G.players[pi].board[tier];
          if (!list.length) continue;
          const victim = list[rnd(list.length)];
          await killCard(pi, victim.uid);
          logLine(t('logTook', { event: pick(ev.name, ev.nameAr), card: CARDS[victim.id].name, name: G.players[pi].name }), 'death');
        }
        await sleep(220);
      }
    }
  }

  renderAll();
  await sleep(320);
  await resolveCascade();
}

async function killCard(pi, uid) {
  const card = allBoardCards(pi).find((c) => c.uid === uid);
  const node = document.querySelector(`#board${pi} [data-uid="${uid}"]`);
  if (card && typeof showDyingCard === 'function') showDyingCard(pi, card);
  if (node) {
    node.classList.add('dying');
    await sleep(660);
  }
  if (typeof clearDyingCard === 'function') clearDyingCard();
  const p = G.players[pi];
  ROW_ORDER.forEach((tier) => {
    p.board[tier] = p.board[tier].filter((c) => c.uid !== uid);
  });
  renderAll();
}

/* ============ CASCADE ============ */
async function resolveCascade() {
  G.phase = 'cascade';
  renderAll();
  let deaths = 0;
  let guard = 0;
  let found = true;
  while (found && guard++ < 24) {
    found = false;
    for (const pi of [0, 1]) {
      for (const tier of CASCADE_ORDER) {
        const list = [...G.players[pi].board[tier]];
        for (const card of list) {
          if (!G.players[pi].board[tier].some((c) => c.uid === card.uid)) continue;
          if (hasFood(pi, card)) continue;
          await killCard(pi, card.uid);
          deaths++;
          found = true;
          logLine(t('logStarved', { card: CARDS[card.id].name, food: foodNames(card), name: G.players[pi].name }), 'death');
          await sleep(160);
        }
      }
    }
  }
  if (!deaths) {
    logLine(t('logCascadeOk'), 'good');
    toast(t('toastFoodOk'), 'good');
  } else {
    logLine(t(deaths === 1 ? 'logCascadeDeathsOne' : 'logCascadeDeaths', { n: deaths }), 'death');
  }
  reportWeb();
  await sleep(300);
  endRound();
}

function reportWeb() {
  [0, 1].forEach((pi) => {
    const b = G.players[pi].board;
    const tiers = ROW_ORDER.filter((t) => b[t].length).length;
    const total = allBoardCards(pi).length;
    if (!total) {
      logLine(t('logBoardEmpty', { name: G.players[pi].name }), 'death');
      return;
    }
    const chain = ['producer', 'primary', 'secondary', 'apex'].every((t) => b[t].length);
    if (chain) logLine(t('logFullChain', { name: G.players[pi].name, n: tiers }), 'good');
    else if (tiers >= 2) logLine(t('logRowsLeft', { name: G.players[pi].name, n: tiers, total }), '');
  });
}

function endRound() {
  [0, 1].forEach((pi) => drawCard(pi));
  if (G.round >= ROUNDS) {
    G.finished = true;
    G.phase = 'score';
    G.busy = false;
    renderAll();
    showScore();
    return;
  }
  G.round += 1;
  G.keeper = G.keeper === 0 ? 1 : 0;
  G.phase = 'grow';
  G.activePlayer = 0;
  G.playsLeft = PLAYS_PER_ROUND;
  G.selected = null;
  G.busy = false;
  ensureHand(0);
  renderAll();
  logLine(t('logRoundStart', { n: G.round, name: G.players[G.keeper].name }), 'event');
  if (G.players[0].isBot) scheduleBotGrow();
}

/* ============ SCORE ============ */
function computeScore(pi) {
  const p = G.players[pi];
  const b = p.board;
  let base = 0;
  let count = 0;
  ROW_ORDER.forEach((tier) => {
    b[tier].forEach((c) => {
      base += TIERS[tier].points + (c.bonus || 0);
      count++;
    });
  });
  const chain = ['producer', 'primary', 'secondary', 'apex'].every((t) => b[t].length > 0);
  const recycler = b.recycler.length > 0;
  const chainBonus = chain ? 5 : 0;
  const recyclerBonus = recycler ? 2 : 0;
  const tiers = ROW_ORDER.filter((t) => b[t].length).length;
  return {
    name: p.name, avatar: p.avatar,
    base, count, chainBonus, recyclerBonus, tiers,
    cards: allBoardCards(pi),
    total: base + chainBonus + recyclerBonus,
  };
}
