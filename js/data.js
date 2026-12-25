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
    name: 'First rains', emoji: '🌧️',
    rule: 'The water arrives: every producer gets +1 point, and every primary consumer gets +1 point.',
    why: 'Rain brings the grass back, so the plants grow and the animals that eat them grow with them.',
    effect: { bonus: { producer: 1, primary: 1 } },
  },
  {
    id: 'wildfire',
    name: 'Wildfire', emoji: '🔥',
    rule: 'Burns one producer, and takes one animal from the row above it (a primary consumer) with it.',
    why: 'Fire starts in the plants. If you hold more than one plant you lose just one, and the web stays standing.',
    effect: { remove: { producer: 1, primary: 1 } },
  },
  {
    id: 'drought',
    name: 'Drought', emoji: '☀️',
    rule: 'The grazing dries up: one producer dies for each player.',
    why: 'A hit on the base. A player leaning on a single plant has nothing left to eat afterwards.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'locusts',
    name: 'Locust swarm', emoji: '🦗',
    rule: 'The swarm strips the green: one producer dies for each player.',
    why: 'Locusts hit the plants. A wider mix of plants spreads the loss.',
    effect: { remove: { producer: 1 } },
  },
  {
    id: 'flood',
    name: 'Flood', emoji: '🌊',
    rule: 'Water covers the grazing: one primary consumer dies for each player.',
    why: 'A loss in the second row, and the cascade can climb from there.',
    effect: { remove: { primary: 1 } },
  },
  {
    id: 'disease',
    name: 'Disease outbreak', emoji: '🦠',
    rule: 'Disease among the animals: one secondary consumer dies for each player.',
    why: 'The middle rows are what link the web together. When they fall, what sits above them falls too.',
    effect: { remove: { secondary: 1 } },
  },
  {
    id: 'poaching',
    name: 'Poaching', emoji: '🎯',
    rule: 'Poachers take one apex predator from each player.',
    why: 'The top of the web comes off easily, but with a wide web the rest keeps living.',
    effect: { remove: { apex: 1 } },
  },
  {
    id: 'carcass',
    name: 'Carcass bounty', emoji: '🦴',
    rule: 'A big animal dies: every recycler on the board gets +2 points. Nothing dies today.',
    why: 'Scavengers profit from death, so having them in the web raises your score.',
    effect: { bonus: { recycler: 2 } },
  },
];

const EVENT_COUNT = EVENTS.length;

/* Creature photos (Wikimedia Commons — details in CREDITS.md) */
Object.keys(CARDS).forEach((id) => { CARDS[id].img = 'img/' + id + '.jpg'; });
