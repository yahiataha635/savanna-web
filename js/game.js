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
  for (let i = 0; i < HAND_SIZE; i++) {
    drawCard(0);
    drawCard(1);
  }
  clearLog();
  logLine('Game on: 6 rounds, and the keeper flips an event card every round.', 'good');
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
  if (!data.eats.length) return 'food';
  return data.eats.map((id) => CARDS[id].name).join(' or ');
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
    toast('That card goes in the ' + TIERS[data.tier].en + ' row', 'bad');
    return;
  }
  if (!canPlay(pi, card)) {
    toast(`${data.name} needs ${foodNames(card)} on the board first`, 'bad');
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
  logLine(`<b>${p.name}</b> played ${data.name} (${TIERS[data.tier].points} pts) in ${TIERS[data.tier].en}`, '');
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
    logLine(`<b>${p.name}</b> played ${data.name} in ${TIERS[data.tier].en}`, '');
    renderAll();
    await sleep(650);
  }
  if (!plays) logLine(`<b>${p.name}</b> had nothing playable and passed`, '');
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
  logLine(`Round ${G.round}: the keeper (${G.players[G.keeper].name}) flips the event card`, 'event');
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
  G.lastEventLabel = ev.ar;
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
  logLine(`Event: <b>${ev.name}</b>`, 'event');

  if (ev.effect.bonus) {
    Object.entries(ev.effect.bonus).forEach(([tier, n]) => {
      [0, 1].forEach((pi) => {
        G.players[pi].board[tier].forEach((c) => { c.bonus += n; });
      });
    });
    logLine('The event bonus went onto the cards already on the board', 'good');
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
        if (idx < 0) { logLine('The deck has no producers left to add', ''); continue; }
        const [card] = G.deck.splice(idx, 1);
        G.players[pi].board.producer.push(card);
        logLine(`<b>${ev.name}</b> put ${CARDS[card.id].name} into ${G.players[pi].name}'s web`, 'good');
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
          logLine(`<b>${ev.name}</b> took ${CARDS[victim.id].name} from ${G.players[pi].name}`, 'death');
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
          logLine(`${CARDS[card.id].name} starved: no ${foodNames(card)} on ${G.players[pi].name}'s board`, 'death');
          await sleep(160);
        }
      }
    }
  }
  if (!deaths) {
    logLine('Cascade done: every creature found its food', 'good');
    toast('Everyone found their food', 'good');
  } else {
    logLine(`Cascade done: ${deaths} creature${deaths === 1 ? '' : 's'} died`, 'death');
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
      logLine(`<b>${G.players[pi].name}</b>: the board is empty`, 'death');
      return;
    }
    const chain = ['producer', 'primary', 'secondary', 'apex'].every((t) => b[t].length);
    if (chain) logLine(`<b>${G.players[pi].name}</b> still has a full chain standing (${tiers} rows)`, 'good');
    else if (tiers >= 2) logLine(`<b>${G.players[pi].name}</b> has ${tiers} rows and ${total} creatures left`, '');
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
  logLine(`— Round ${G.round} — the keeper is now ${G.players[G.keeper].name}`, 'event');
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
