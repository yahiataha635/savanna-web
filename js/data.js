/* SAVANNA WEB — card & event data
   Every card: what it eats, who eats it, and its points. */

const TIERS = {
  producer: {
    key: 'producer',
    en: 'PRODUCERS',
    points: 1,
    color: '#2F6B3C',
    tint: '#E9F2E2',
    line: '#C9DCC0',
  },
  primary: {
    key: 'primary',
    en: 'PRIMARY CONSUMERS',
    points: 2,
    color: '#A8791B',
    tint: '#F8F0D6',
    line: '#E7D6A8',
  },
  secondary: {
    key: 'secondary',
    en: 'SECONDARY CONSUMERS',
    points: 3,
    color: '#C05F2B',
    tint: '#FBE8D6',
    line: '#EFC7A9',
  },
  apex: {
    key: 'apex',
    en: 'APEX PREDATORS',
    points: 4,
    color: '#7C2038',
    tint: '#F7E2E6',
    line: '#E7C3CB',
  },
  recycler: {
    key: 'recycler',
    en: 'SCAVENGERS & DECOMPOSERS',
    points: 2,
    color: '#4F4F7A',
    tint: '#ECEAF5',
    line: '#CFCBE2',
  },
};

/* Row order on screen, top to bottom */
const ROW_ORDER = ['apex', 'secondary', 'primary', 'producer', 'recycler'];

/* Cascade order: bottom of the web upward */
const CASCADE_ORDER = ['primary', 'secondary', 'apex'];

const CARDS = {
  grass: {
    id: 'grass', tier: 'producer', emoji: '🌾',
    name: 'Red oat grass', sci: 'Themeda triandra',
    eats: [], eatenBy: ['gazelle', 'zebra', 'baboon'],
    skill: 'Comes back fast after the first rain',
    note: 'The base of the web: without it nothing lives.',
  },
  acacia: {
    id: 'acacia', tier: 'producer', emoji: '🌳',
    name: 'Acacia', sci: 'Vachellia tortilis',
    eats: [], eatenBy: ['gazelle', 'zebra', 'baboon'],
    skill: 'Pods are high in protein',
    note: 'Gazelles, zebras and baboons all feed on it.',
  },
  shrub: {
    id: 'shrub', tier: 'producer', emoji: '🌿',
    name: 'Shrub', sci: 'Grewia bicolor',
    eats: [], eatenBy: ['gazelle', 'zebra'],
    skill: 'Stays green through the dry season',
    note: 'The backup food when the grass dries out.',
  },
  marula: {
    id: 'marula', tier: 'producer', emoji: '🌴',
    name: 'Marula', sci: 'Sclerocarya birrea',
    eats: [], eatenBy: ['baboon'],
    skill: 'Heavy fruit in summer',
    note: 'Feeds the baboon, which depends on more than one plant.',
  },

  gazelle: {
    id: 'gazelle', tier: 'primary', emoji: '🦌',
    name: "Thomson's gazelle", sci: 'Eudorcas thomsonii',
    eats: ['grass', 'shrub', 'acacia', 'marula'], eatenBy: ['cheetah', 'lion', 'hyena', 'wilddog'],
    skill: 'Fast, it outruns the cheetah',
    note: 'Eats more than one plant, which makes it harder to starve out.',
  },
  zebra: {
    id: 'zebra', tier: 'primary', emoji: '🦓',
    name: 'Plains zebra', sci: 'Equus quagga',
    eats: ['grass', 'shrub', 'acacia'], eatenBy: ['lion', 'hyena', 'wilddog'],
    skill: 'Eats the coarse grass',
    note: 'Big herds, and it feeds from more than one source.',
  },

  baboon: {
    id: 'baboon', tier: 'secondary', emoji: '🐒',
    name: 'Olive baboon', sci: 'Papio anubis',
    eats: ['grass', 'marula', 'acacia'], eatenBy: ['lion'],
    skill: 'Climbs for the fruit',
    note: 'Partly omnivorous: plant matter and insects.',
  },
  hyena: {
    id: 'hyena', tier: 'secondary', emoji: '🐺',
    name: 'Spotted hyena', sci: 'Crocuta crocuta',
    eats: ['gazelle', 'zebra'], eatenBy: ['lion'],
    skill: 'Hunts in groups',
    note: 'If the gazelle and zebra go, the hyena starves.',
  },
  wilddog: {
    id: 'wilddog', tier: 'secondary', emoji: '🐕',
    name: 'African wild dog', sci: 'Lycaon pictus',
    eats: ['gazelle', 'zebra'], eatenBy: ['lion'],
    skill: 'Runs long distances',
    note: 'Hunts by long, coordinated chases.',
  },

  cheetah: {
    id: 'cheetah', tier: 'apex', emoji: '🐆',
    name: 'Cheetah', sci: 'Acinonyx jubatus',
    eats: ['gazelle'], eatenBy: ['lion'],
    skill: 'The fastest land animal',
    note: 'Leans on the gazelle alone — that is its weakness.',
  },
  lion: {
    id: 'lion', tier: 'apex', emoji: '🦁',
    name: 'Lion', sci: 'Panthera leo',
    eats: ['zebra', 'gazelle', 'hyena', 'wilddog', 'baboon'], eatenBy: [],
    skill: 'Takes almost anything',
    note: 'Top of the web: nothing eats it.',
  },

  vulture: {
    id: 'vulture', tier: 'recycler', emoji: '🦅',
    name: 'Vulture', sci: 'Gyps africanus',
    eats: [], eatenBy: [],
    skill: 'Eats anything dead',
    note: 'Stops disease spreading and keeps the savanna clean.',
    exempt: true,
  },
  termite: {
    id: 'termite', tier: 'recycler', emoji: '🐜',
    name: 'Termite', sci: 'Macrotermes michaelseni',
    eats: [], eatenBy: [],
    skill: 'Breaks down dead plant matter into soil',
    note: 'Decomposer: it opens the way for new growth.',
    exempt: true,
  },
};

/* Shared deck recipe */
const DECK_RECIPE = [
  ['grass', 4], ['acacia', 3], ['shrub', 3], ['marula', 2],
  ['gazelle', 3], ['zebra', 3],
  ['baboon', 2], ['hyena', 2], ['wilddog', 2],
  ['cheetah', 2], ['lion', 2],
  ['vulture', 2], ['termite', 2],
];

const EVENTS = [
  {
    id: 'rains',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 26h20a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-1 16z" fill="currentColor" opacity=".85"/><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M17 32l-2 6"/><path d="M25 32l-2 6"/><path d="M33 32l-2 6"/></g></svg>`,
    name: 'First rains', emoji: '🌧️',
    rule: 'The water arrives: every producer gets +1 point, and every primary consumer gets +1 point.',
    why: 'Rain brings the grass back, so the plants grow and the animals that eat them grow with them.',
    effect: { bonus: { producer: 1, primary: 1 } },
  },
  {
    id: 'wildfire',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c7 9 11 12 11 19a11 11 0 0 1-22 0c0-5 3-8 6-11 0 4 2 6 4 6 2 0 3-2 3-5 0-3-1-6-2-9z" fill="currentColor"/><path d="M24 24c3 4 5 5 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z" fill="#F2EAD6"/></svg>`,
    name: 'Wildfire', emoji: '🔥',
    rule: 'Burns one producer, and takes one animal from the row above it (a primary consumer) with it.',
    why: 'Fire starts in the plants. If you hold more than one plant you lose just one, and the web stays standing.',
    effect: { remove: { producer: 1, primary: 1 } },
  },
  {
    id: 'drought',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="currentColor"/><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M24 6v5"/><path d="M24 37v5"/><path d="M6 24h5"/><path d="M37 24h5"/><path d="M11 11l3.5 3.5"/><path d="M33.5 33.5L37 37"/><path d="M37 11l-3.5 3.5"/><path d="M14.5 33.5L11 37"/></g></svg>`,
    name: 'Drought', emoji: '☀️',
    rule: 'The grazing dries up: one producer dies for each player.',
    why: 'A hit on the base. A player leaning on a single plant has nothing left to eat afterwards.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'locusts',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><ellipse cx="20" cy="26" rx="9" ry="5.5"/><circle cx="31" cy="23" r="4"/><ellipse cx="14" cy="17" rx="6" ry="4" transform="rotate(-25 14 17)"/><circle cx="36" cy="34" r="3.5"/><ellipse cx="28" cy="37" rx="7" ry="3.6"/></g><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21l-5-7"/><path d="M22 21l1-8"/><path d="M13 30l-4 5"/><path d="M20 31l-1 7"/></g></svg>`,
    name: 'Locust swarm', emoji: '🦗',
    rule: 'The swarm strips the green: one producer dies for each player.',
    why: 'Locusts hit the plants. A wider mix of plants spreads the loss.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'flood',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"><path d="M6 18c4-4 8 4 12 0s8 4 12 0 8 4 12 0"/><path d="M6 27c4-4 8 4 12 0s8 4 12 0 8 4 12 0"/><path d="M6 36c4-4 8 4 12 0s8 4 12 0 8 4 12 0"/></g></svg>`,
    name: 'Flood', emoji: '🌊',
    rule: 'Water covers the grazing: one primary consumer dies for each player.',
    why: 'A loss in the second row, and the cascade can climb from there.',
    effect: { remove: { primary: 1 } },
  },
  {
    id: 'disease',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="11" fill="currentColor" opacity=".9"/><g stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M24 5v6"/><path d="M24 37v6"/><path d="M5 24h6"/><path d="M37 24h6"/><path d="M11 11l4 4"/><path d="M33 33l4 4"/><path d="M37 11l-4 4"/><path d="M15 33l-4 4"/></g><g fill="#F2EAD6"><circle cx="20" cy="21" r="2.2"/><circle cx="28" cy="27" r="2.2"/></g></svg>`,
    name: 'Disease outbreak', emoji: '🦠',
    rule: 'Disease among the animals: one secondary consumer dies for each player.',
    why: 'The middle rows are what link the web together. When they fall, what sits above them falls too.',
    effect: { remove: { secondary: 1 } },
  },
  {
    id: 'poaching',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="24" cy="24" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M24 4v7"/><path d="M24 37v7"/><path d="M4 24h7"/><path d="M37 24h7"/></g></svg>`,
    name: 'Poaching', emoji: '🎯',
    rule: 'Poachers take one apex predator from each player.',
    why: 'The top of the web comes off easily, but with a wide web the rest keeps living.',
    effect: { remove: { apex: 1 } },
  },
  {
    id: 'carcass',
    icon: `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="currentColor"><circle cx="12" cy="14" r="5"/><circle cx="18" cy="19" r="4"/><circle cx="36" cy="34" r="5"/><circle cx="30" cy="29" r="4"/><rect x="14" y="15" width="22" height="6" rx="3" transform="rotate(45 25 25)"/></g></svg>`,
    name: 'Carcass bounty', emoji: '🦴',
    rule: 'A big animal dies: every recycler on the board gets +2 points. Nothing dies today.',
    why: 'Scavengers profit from death, so having them in the web raises your score.',
    effect: { bonus: { recycler: 2 } },
  },
];

const EVENT_COUNT = EVENTS.length;

/* Creature photos (Wikimedia Commons — details in CREDITS.md) */
Object.keys(CARDS).forEach((id) => { CARDS[id].img = 'img/' + id + '.jpg'; });
