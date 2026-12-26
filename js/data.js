/* SAVANNA WEB — card and event data.
   Every card: what it eats, who eats it, its points and its field note. */

const TIERS = {
  producer: {
    key: 'producer',
    en: 'PRODUCERS',
    short: 'PRODUCERS',
    band: 'PRODUCERS',
    label: 'Producer',
    points: 1,
    color: '#3C6B3C',
    deep: '#2A4F2D',
    tint: '#EAF2E1',
    line: '#C9DCC0',
  },
  primary: {
    key: 'primary',
    en: 'PRIMARY CONSUMERS',
    short: 'PRIMARY',
    band: 'PRIMARY',
    label: 'Primary consumer',
    points: 2,
    color: '#A87A22',
    deep: '#7C5A16',
    tint: '#F8F0D5',
    line: '#E3D1A1',
  },
  secondary: {
    key: 'secondary',
    en: 'SECONDARY CONSUMERS',
    short: 'SECONDARY',
    band: 'SECONDARY',
    label: 'Secondary consumer',
    points: 3,
    color: '#B65B2B',
    deep: '#8A4120',
    tint: '#FAE9D7',
    line: '#EAC3A2',
  },
  apex: {
    key: 'apex',
    en: 'APEX PREDATORS',
    short: 'APEX',
    band: 'APEX',
    label: 'Apex predator',
    points: 4,
    color: '#7C2438',
    deep: '#591727',
    tint: '#F7E5E8',
    line: '#E3BFC6',
  },
  recycler: {
    key: 'recycler',
    en: 'SCAVENGERS & DECOMPOSERS',
    short: 'SCAVENGERS',
    band: 'SCAVENGERS',
    label: 'Scavenger',
    points: 1,
    color: '#544F7A',
    deep: '#3C3860',
    tint: '#ECEAF6',
    line: '#CDC8E1',
  },
};

/* Row order on the board, top to bottom */
const ROW_ORDER = ['apex', 'secondary', 'primary', 'producer', 'recycler'];

/* Cascade order: the death climbs from the bottom of the web upward */
const CASCADE_ORDER = ['primary', 'secondary', 'apex'];

const CARDS = {
  /* ---------- producers ---------- */
  grass: {
    id: 'grass', tier: 'producer',
    name: 'Red oat grass', sci: 'Themeda triandra',
    eats: [], eatenBy: ['gazelle', 'zebra'],
    eatsLabel: 'Sunlight & soil',
    skill: 'Comes back fast after the first rain',
    note: 'The base of the web. Without it nothing above it lives.',
  },
  forbs: {
    id: 'forbs', tier: 'producer',
    name: 'Forbs', sci: 'Bidens pilosa',
    eats: [], eatenBy: ['gazelle', 'zebra'],
    eatsLabel: 'Sunlight & soil',
    skill: 'Broad leaves, quick to flower',
    note: 'The soft green growth between the grasses.',
  },
  shrub: {
    id: 'shrub', tier: 'producer',
    name: 'Shrub', sci: 'Grewia bicolor',
    eats: [], eatenBy: ['gazelle', 'zebra', 'baboon'],
    eatsLabel: 'Sunlight & soil',
    skill: 'Stays green through the dry season',
    note: 'The backup food when the grass dries out.',
  },
  acacia: {
    id: 'acacia', tier: 'producer',
    name: 'Acacia', sci: 'Vachellia tortilis',
    eats: [], eatenBy: ['gazelle', 'zebra', 'baboon'],
    eatsLabel: 'Sunlight & soil',
    skill: 'Pods are high in protein',
    note: 'Browsers and grazers share it: three animals feed here.',
  },
  marula: {
    id: 'marula', tier: 'producer',
    name: 'Marula', sci: 'Sclerocarya birrea',
    eats: [], eatenBy: ['baboon'],
    eatsLabel: 'Sunlight & soil',
    skill: 'Heavy fruit in summer',
    note: 'Only the baboon feeds here, so the baboon needs more than marula.',
  },

  /* ---------- primary consumers ---------- */
  gazelle: {
    id: 'gazelle', tier: 'primary',
    name: "Thomson's gazelle", sci: 'Eudorcas thomsonii',
    eats: ['grass', 'forbs', 'shrub', 'acacia'],
    eatenBy: ['cheetah', 'hyena', 'wilddog', 'lion', 'leopard'],
    skill: 'Outruns the cheetah',
    note: 'Four plants on the menu: hard to starve out.',
  },
  zebra: {
    id: 'zebra', tier: 'primary',
    name: 'Plains zebra', sci: 'Equus quagga',
    eats: ['grass', 'forbs', 'shrub', 'acacia'],
    eatenBy: ['hyena', 'wilddog', 'lion'],
    skill: 'Eats the coarse grass others leave',
    note: 'Big herds, and it feeds from more than one plant.',
  },

  /* ---------- secondary consumers ---------- */
  hyena: {
    id: 'hyena', tier: 'secondary',
    name: 'Spotted hyena', sci: 'Crocuta crocuta',
    eats: ['gazelle', 'zebra'],
    eatenBy: ['lion'],
    skill: 'Hunts in groups',
    note: 'If the gazelle and the zebra go, the hyena starves.',
  },
  baboon: {
    id: 'baboon', tier: 'secondary',
    name: 'Olive baboon', sci: 'Papio anubis',
    eats: ['acacia', 'shrub', 'marula'],
    eatenBy: ['lion', 'leopard'],
    skill: 'Climbs for the fruit',
    note: 'Partly omnivorous: plant matter and insects.',
  },
  cheetah: {
    id: 'cheetah', tier: 'secondary',
    name: 'Cheetah', sci: 'Acinonyx jubatus',
    eats: ['gazelle'],
    eatenBy: ['lion'],
    skill: 'The fastest land animal',
    note: 'Leans on the gazelle alone. That is its weakness.',
  },
  wilddog: {
    id: 'wilddog', tier: 'secondary',
    name: 'African wild dog', sci: 'Lycaon pictus',
    eats: ['gazelle', 'zebra'],
    eatenBy: ['lion'],
    skill: 'Runs long distances',
    note: 'Hunts by long, coordinated chases.',
  },

  /* ---------- apex predators ---------- */
  lion: {
    id: 'lion', tier: 'apex',
    name: 'Lion', sci: 'Panthera leo',
    eats: ['zebra', 'gazelle', 'hyena', 'wilddog', 'baboon', 'cheetah'],
    eatenBy: [],
    skill: 'Takes almost anything',
    note: 'Top of the web: nothing eats it.',
  },
  leopard: {
    id: 'leopard', tier: 'apex',
    name: 'Leopard', sci: 'Panthera pardus',
    eats: ['gazelle', 'baboon'],
    eatenBy: [],
    skill: 'Drags prey up a tree',
    note: 'A narrow diet: it lives on the baboon and the gazelle.',
  },

  /* ---------- scavengers & decomposers ---------- */
  vulture: {
    id: 'vulture', tier: 'recycler',
    name: 'White-backed vulture', sci: 'Gyps africanus',
    eats: [], eatenBy: [],
    eatsLabel: 'Carrion',
    skill: 'Eats anything dead',
    note: 'Never starves: carrion is always on the table.',
    exempt: true,
  },
  termite: {
    id: 'termite', tier: 'recycler',
    name: 'Termite', sci: 'Macrotermes michaelseni',
    eats: [], eatenBy: [],
    eatsLabel: 'Dead plant matter',
    skill: 'Turns dead wood back into soil',
    note: 'A decomposer: it opens the way for new growth.',
    exempt: true,
  },
};

/* The shared deck */
const DECK_RECIPE = [
  ['grass', 4], ['forbs', 3], ['shrub', 3], ['acacia', 3], ['marula', 2],
  ['gazelle', 3], ['zebra', 3],
  ['hyena', 2], ['baboon', 2], ['cheetah', 2], ['wilddog', 2],
  ['lion', 2], ['leopard', 1],
  ['vulture', 2], ['termite', 2],
];

const ICON = {
  rain: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 36h28a9 9 0 0 0 0-18 13 13 0 0 0-25-3 10 10 0 0 0-3 21z" fill="currentColor" opacity=".9"/><g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M23 44l-3 8"/><path d="M33 44l-3 8"/><path d="M43 44l-3 8"/></g></svg>`,
  fire: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6c9 12 15 16 15 26a15 15 0 0 1-30 0c0-7 4-11 8-15 0 5 3 8 5 8 3 0 4-3 4-7 0-4-1-8-2-12z" fill="currentColor"/><path d="M32 30c4 5 6 7 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#F6EEDC"/></svg>`,
  sun: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="12" fill="currentColor"/><g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M32 6v7"/><path d="M32 51v7"/><path d="M6 32h7"/><path d="M51 32h7"/><path d="M13 13l5 5"/><path d="M46 46l5 5"/><path d="M51 13l-5 5"/><path d="M18 46l-5 5"/></g></svg>`,
  locust: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><ellipse cx="26" cy="36" rx="12" ry="7"/><circle cx="41" cy="31" r="5"/><ellipse cx="18" cy="22" rx="8" ry="5" transform="rotate(-25 18 22)"/><circle cx="48" cy="46" r="4.5"/><ellipse cx="37" cy="50" rx="9" ry="4.6"/></g><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M22 29l-7-9"/><path d="M29 29l1-11"/><path d="M17 41l-6 7"/><path d="M26 42l-1 9"/></g></svg>`,
  wave: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="currentColor" stroke-width="4" stroke-linecap="round" fill="none"><path d="M6 22c5-6 11 6 16 0s11 6 16 0 11 6 16 0"/><path d="M6 34c5-6 11 6 16 0s11 6 16 0 11 6 16 0"/><path d="M6 46c5-6 11 6 16 0s11 6 16 0 11 6 16 0"/></g></svg>`,
  virus: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="currentColor" opacity=".92"/><g stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M32 6v8"/><path d="M32 50v8"/><path d="M6 32h8"/><path d="M50 32h8"/><path d="M13 13l6 6"/><path d="M45 45l6 6"/><path d="M51 13l-6 6"/><path d="M19 45l-6 6"/></g><g fill="#F6EEDC"><circle cx="27" cy="28" r="2.6"/><circle cx="37" cy="36" r="2.6"/></g></svg>`,
  target: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="3.6"/><circle cx="32" cy="32" r="6" fill="currentColor"/><g stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M32 5v9"/><path d="M32 50v9"/><path d="M5 32h9"/><path d="M50 32h9"/></g></svg>`,
  bone: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor"><circle cx="16" cy="18" r="7"/><circle cx="24" cy="25" r="5.5"/><circle cx="48" cy="46" r="7"/><circle cx="40" cy="39" r="5.5"/><rect x="18" y="20" width="30" height="8" rx="4" transform="rotate(45 33 33)"/></g></svg>`,
};

const EVENTS = [
  {
    id: 'rains', icon: ICON.rain, accent: '#3C6B3C',
    name: 'First rains',
    rule: 'The water arrives. Each player adds one <b>PRODUCER</b> from the deck to the top of their web.',
    why: 'Rain brings the grass back, so the base of every web gets one card stronger.',
    effect: { addProducer: 1 },
  },
  {
    id: 'wildfire', icon: ICON.fire, accent: '#B65B2B',
    name: 'Wildfire',
    rule: 'Burns one <b>PRODUCER</b> and takes one <b>PRIMARY CONSUMER</b> with it. Each player chooses which.',
    why: 'Fire starts in the plants. Hold more than one plant and you lose just one, and the web stays standing.',
    effect: { remove: { producer: 1, primary: 1 } },
  },
  {
    id: 'drought', icon: ICON.sun, accent: '#A87A22',
    name: 'Drought',
    rule: 'The grazing dries up. Each player loses one <b>PRODUCER</b> of their choice.',
    why: 'A hit on the base of the web. A player leaning on a single plant has nothing left to eat.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'locusts', icon: ICON.locust, accent: '#7C5A16',
    name: 'Locust swarm',
    rule: 'The swarm strips the green. Each player loses one <b>PRODUCER</b> of their choice.',
    why: 'Locusts hit the plants, and everything above the plants feels it next.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'flood', icon: ICON.wave, accent: '#3F6B7A',
    name: 'Flood',
    rule: 'Water covers the grazing. Each player loses one <b>PRIMARY CONSUMER</b> of their choice.',
    why: 'A loss in the second row, and the cascade can climb from there.',
    effect: { remove: { primary: 1 } },
  },
  {
    id: 'disease', icon: ICON.virus, accent: '#544F7A',
    name: 'Disease outbreak',
    rule: 'Disease among the animals. Each player loses one <b>SECONDARY CONSUMER</b> of their choice.',
    why: 'The middle rows hold the web together. When they fall, what sits above them falls too.',
    effect: { remove: { secondary: 1 } },
  },
  {
    id: 'poaching', icon: ICON.target, accent: '#7C2438',
    name: 'Poaching',
    rule: 'Poachers take one <b>APEX PREDATOR</b> from each player.',
    why: 'The top of the web comes off easily, but with a wide web the rest keeps living.',
    effect: { remove: { apex: 1 } },
  },
  {
    id: 'carcass', icon: ICON.bone, accent: '#3C6B3C',
    name: 'Carcass bounty',
    rule: 'A big animal dies on the plain. Every <b>SCAVENGER &amp; DECOMPOSER</b> on a board scores <b>+2</b>. Nothing dies today.',
    why: 'Scavengers profit from death, so keeping one in the web raises your score.',
    effect: { bonus: { recycler: 2 } },
  },
];

/* Creature photos (Wikimedia Commons: see CREDITS.md) */
Object.keys(CARDS).forEach((id) => { CARDS[id].img = 'img/' + id + '.jpg'; });
