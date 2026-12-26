/* SAVANNA WEB — language layer
   English is the default. Arabic is a full translation of the interface;
   card names and scientific names stay in English in both languages. */

const LANG_KEY = 'savanna-web-lang';
let LANG = 'en';
try {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'ar' || saved === 'en') LANG = saved;
} catch (e) { /* private mode */ }

const isAR = () => LANG === 'ar';
/* pick the right side of a pair of strings */
const pick = (en, ar) => (isAR() ? (ar === undefined || ar === null ? en : ar) : en);

const STR = {
  en: {
    /* top bar */
    brandSub: 'the savanna food web game',
    rules: 'RULES',
    settings: 'Settings',
    newGameTitle: 'New game',
    close: 'Close',
    phaseGrow: 'GROW', phaseWeather: 'WEATHER', phaseCascade: 'CASCADE', phaseScore: 'SCORE',
    phaseGrowSub: 'Grow', phaseWeatherSub: 'Weather', phaseCascadeSub: 'Cascade', phaseScoreSub: 'Score',
    roundN: 'ROUND {n} / 6', gameOver: 'GAME OVER',
    tabYou: 'YOUR BOARD', tabOpp: 'OPPONENT', tabPlayer: 'PLAYER {n}',
    deckOrganisms: 'ORGANISMS · {n}', deckEvents: 'EVENTS · {n}',
    deckName: 'SAVANNA WEB', deckEventName: 'EVENT DECK',
    logTitle: 'ROUND LOG',
    /* board */
    keeper: 'KEEPER', fullChain: 'FULL CHAIN +5', cardsOnBoard: '{n} cards on the board',
    yourHand: 'Your hand', botHand: "{name}'s hand", cardsN: '{n} cards',
    pickCard: ' — pick a card, then tap its row', noCards: 'No cards in your hand',
    faceDown: 'Face down', botCard: 'bot card', ptsEach: '{n} points each', ptsEachOne: '1 point each',
    cardActive: 'ACTIVE', eats: 'Eats', eatenBy: 'Eaten by', fact: 'Fact', noFood: 'NO FOOD',
    sunlight: 'Sunlight & soil', carrion: 'Carrion & remains', dying: 'NO FOOD · DIES',
    /* buttons / turn */
    startRound: 'Start the round', endTurn: 'End my turn', done: 'Done',
    botPlaying: 'Bot is playing...', flipEvent: 'Flip the event card',
    keeperFlipping: 'The keeper is flipping...', cascadeRunning: 'Cascade running...', seeScore: 'See the score',
    turnPlay: '{name}: play {n} from your hand', turnPlayOne: '{name}: play 1 card from your hand',
    turnOver: 'Turn over', waitBot: 'Waiting for the bot to play its cards',
    youKeeper: 'You are the keeper: flip the event', isKeeper: '{name} is the keeper',
    cascadeHint: 'Any creature with no food dies — and the death climbs upward',
    allDone: 'All 6 rounds are done',
    /* event card */
    eventLabel: 'EVENT', weatherLabel: 'WEATHER', whyMatters: 'Why it matters',
    sharedDeck: 'SHARED DECK · round {n} of 6', next: 'NEXT',
    /* score */
    finalScore: 'Final score', scoreSub: '6 rounds · the same events · two boards',
    winner: 'WINNER', tie: 'TIE', survivingPoints: 'Surviving points',
    creatureOne: '1 creature', creatureN: '{n} creatures',
    chainBonus: 'Full chain bonus', recyclerBonus: 'Recycler bonus', total: 'TOTAL',
    boardEmpty: 'board empty', newGame: 'New game', changeMode: 'Change mode', ptsUnit: ' pts',
    lessonTie: 'A tie. The same event hit both boards, and both webs held the same weight.',
    lessonRows: 'Same rows standing, more creatures left: the wider web won.',
    lessonGap: 'The gap is in the rows still standing. A web keeps a player upright after the same event that took the other one down.',
    lessonLabel: 'The lesson:',
    /* toasts */
    deckToast: 'The shared deck holds {n} cards',
    toastWrongRow: 'That card goes in the {row} row',
    toastNeeds: '{card} needs {food} on the board first',
    toastFoodOk: 'Everyone found their food',
    /* log */
    logGameOn: 'Game on: 6 rounds, and the keeper flips an event card every round.',
    logPlayedPts: '<b>{name}</b> played {card} ({pts} pts) in {row}',
    logPlayed: '<b>{name}</b> played {card} in {row}',
    logPassed: '<b>{name}</b> had nothing playable and passed',
    logRoundKeeper: 'Round {n}: the keeper ({name}) flips the event card',
    logEvent: 'Event: <b>{name}</b>',
    logBonus: 'The event bonus went onto the cards already on the board',
    logNoProducers: 'The deck has no producers left to add',
    logPutProducer: '<b>{event}</b> put {card} into {name}\'s web',
    logTook: '<b>{event}</b> took {card} from {name}',
    logStarved: '{card} starved: no {food} on {name}\'s board',
    logCascadeOk: 'Cascade done: every creature found its food',
    logCascadeDeaths: 'Cascade done: {n} died',
    logCascadeDeathsOne: 'Cascade done: 1 creature died',
    logBoardEmpty: '<b>{name}</b>: the board is empty',
    logFullChain: '<b>{name}</b> still has a full chain standing ({n} rows)',
    logRowsLeft: '<b>{name}</b> has {n} rows and {total} left',
    logRoundStart: '— Round {n} — the keeper is now {name}',
    logFinal: '<b>Final score:</b> {n1} {s1} — {n2} {s2}',
    /* how to play */
    howtoTitle: 'How to Play',
    step1Title: 'Build a Food Web', step1Body: 'Arrange cards into a food web (producer → consumer → apex).',
    step2Title: 'Survive the Rounds', step2Body: 'Face 6 rounds of weather events that can help or harm your web.',
    step3Title: 'Score Points', step3Body: 'Keep your organisms alive, use the chain and recycler bonuses, and get the highest score!',
    altProducer: 'Producer', altPrimary: 'Primary consumer', altApex: 'Apex predator',
    fullRules: 'Full rules', gotIt: 'Got it',
    /* library */
    libTitle: 'Cards Library', tabAll: 'All', tabProducers: 'Producers', tabPrimary: 'Primary',
    tabSecondary: 'Secondary', tabApex: 'Apex', tabRecyclers: 'Recyclers',
    detailsTitle: 'Card Details', type: 'Type', points: 'Points', nothingOnBoard: 'Nothing on this board',
    /* event deck */
    eventDeckTitle: 'Event Deck', drawEvent: 'Draw Event', drawEventLeft: 'Draw Event · {n} left',
    /* settings */
    setTitle: 'Settings', music: 'Music', sfx: 'Sound Effects', language: 'Language',
    gameMode: 'Game Mode', newGameRow: 'New Game', restart: 'Restart',
    modeBot: 'Play against the rival', modeDuo: 'Two players, one device',
    /* start */
    eyebrow: 'A CARD GAME OF THE SAVANNA',
    lead: 'Build a food web that survives six rounds of weather.',
    play: 'Play', howto: 'How to Play', library: 'Cards Library',
    rulesHTML: `
      <h3>Setup</h3>
      <p>Two players facing each other, each with their own board. Each player holds 4 cards, the rest form one shared deck in the middle. One of them is the keeper, and the keeper flips the event card every round.</p>

      <h3>The board</h3>
      <p>Five rows, from the bottom up:</p>
      <ol class="tier-list">
        <li><b>Producers</b> — red oat grass, acacia, shrub, marula <span>1 point</span></li>
        <li><b>Primary Consumers</b> — gazelle, zebra <span>2 points</span></li>
        <li><b>Secondary Consumers</b> — baboon, hyena, wild dog <span>3 points</span></li>
        <li><b>Apex Predators</b> — cheetah, lion <span>4 points</span></li>
        <li><b>Scavengers &amp; Decomposers</b> — vulture, termite <span>2 points</span></li>
      </ol>
      <p>Every card shows what it eats, who eats it, and its points.</p>

      <h3>A round</h3>
      <ol class="rules-steps">
        <li><b>Grow:</b> each player plays two cards from their hand. A producer goes straight into the first row. Any other creature can only come down if its food is already on that player's board.</li>
        <li><b>Weather:</b> the keeper flips an event card and it hits both boards.</li>
        <li><b>Cascade:</b> any creature with no food on its board dies and leaves the board, and the death climbs upward: the grass goes → the zebra starves → the cheetah starves → the lion starves.</li>
        <li>Each player draws one card from the deck.</li>
      </ol>
      <p>Scavengers (vulture, termite) are the exception: they eat carrion and remains, so they never starve.</p>

      <h3>Score (after 6 rounds)</h3>
      <ul class="rules-score">
        <li>The points of every creature still standing.</li>
        <li><b>+5</b> for a full chain still standing (producer → primary → secondary → apex).</li>
        <li><b>+2</b> for a recycler on the board.</li>
      </ul>

      <h3>The idea</h3>
      <p>The same event hits both players. The one who built a web — more than one plant, more than one animal eating the same thing — is still standing. The one who built a single chain loses it all on the first blow.</p>`,
  },

  ar: {
    brandSub: 'لعبة شبكة الغذاء في السافانا',
    rules: 'القواعد',
    settings: 'الإعدادات',
    newGameTitle: 'لعبة جديدة',
    close: 'إغلاق',
    phaseGrow: 'نمو', phaseWeather: 'طقس', phaseCascade: 'انهيار', phaseScore: 'نتيجة',
    phaseGrowSub: 'نمو', phaseWeatherSub: 'طقس', phaseCascadeSub: 'انهيار', phaseScoreSub: 'نتيجة',
    roundN: 'الجولة {n} / 6', gameOver: 'انتهت اللعبة',
    tabYou: 'لوحتك', tabOpp: 'الخصم', tabPlayer: 'اللاعب {n}',
    deckOrganisms: 'الكائنات · {n}', deckEvents: 'الأحداث · {n}',
    deckName: 'SAVANNA WEB', deckEventName: 'رزمة الأحداث',
    logTitle: 'سجل الجولات',
    keeper: 'حارس الجولة', fullChain: 'سلسلة كاملة +5', cardsOnBoard: '{n} بطاقة على اللوحة',
    yourHand: 'يدك', botHand: 'يد {name}', cardsN: '{n} بطاقة',
    pickCard: ' — اختر بطاقة ثم اضغط صفّها', noCards: 'لا بطاقات في يدك',
    faceDown: 'مقلوبة', botCard: 'بطاقة الخصم', ptsEach: '{n} نقاط لكل بطاقة', ptsEachOne: 'نقطة واحدة لكل بطاقة',
    cardActive: 'محددة', eats: 'يتغذى على', eatenBy: 'يأكله', fact: 'معلومة', noFood: 'بلا غذاء',
    sunlight: 'الشمس والتربة', carrion: 'الجيف والبقايا', dying: 'بلا غذاء · يموت',
    startRound: 'ابدأ الجولة', endTurn: 'أنهِ دوري', done: 'تم',
    botPlaying: 'الخصم يلعب...', flipEvent: 'اقلب بطاقة الطقس',
    keeperFlipping: 'حارس الجولة يقلب البطاقة...', cascadeRunning: 'الانهيار جارٍ...', seeScore: 'شاهد النتيجة',
    turnPlay: '{name}: العب {n} بطاقات من يدك', turnPlayOne: '{name}: العب بطاقة واحدة من يدك',
    turnOver: 'انتهى دورك', waitBot: 'بانتظار الخصم ليلعب بطاقاته',
    youKeeper: 'أنت حارس الجولة: اقلب البطاقة', isKeeper: '{name} هو حارس الجولة',
    cascadeHint: 'أي كائن لا يجد غذاءه يموت، والموت يصعد إلى أعلى',
    allDone: 'انتهت الجولات الست',
    eventLabel: 'حدث', weatherLabel: 'طقس', whyMatters: 'لماذا يهم',
    sharedDeck: 'الرزمة المشتركة · الجولة {n} من 6', next: 'التالي',
    finalScore: 'النتيجة النهائية', scoreSub: '6 جولات · نفس الأحداث · لوحتان',
    winner: 'الفائز', tie: 'تعادل', survivingPoints: 'نقاط الكائنات الباقية',
    creatureOne: 'كائن واحد', creatureN: '{n} كائنات',
    chainBonus: 'مكافأة السلسلة الكاملة', recyclerBonus: 'مكافأة المحلّل', total: 'المجموع (نقطة)',
    boardEmpty: 'اللوحة فارغة', newGame: 'لعبة جديدة', changeMode: 'تغيير النمط', ptsUnit: '',
    lessonTie: 'تعادل. نفس الحدث ضرب اللوحتين، وصمدت الشبكتان بالوزن نفسه.',
    lessonRows: 'نفس الصفوف باقية، وعدد أكبر من الكائنات نجا: الشبكة الأوسع فازت.',
    lessonGap: 'الفرق في الصفوف التي ما زالت واقفة. الشبكة تُبقي صاحبها واقفًا بعد نفس الحدث الذي أسقط الآخر.',
    lessonLabel: 'الدرس:',
    deckToast: 'الرزمة المشتركة فيها {n} بطاقة',
    toastWrongRow: 'هذه البطاقة مكانها في صف {row}',
    toastNeeds: '{card} يحتاج {food} على اللوحة أولًا',
    toastFoodOk: 'الكل وجد غذاءه',
    logGameOn: 'بدأت اللعبة: 6 جولات، وحارس الجولة يقلب بطاقة طقس كل جولة.',
    logPlayedPts: '<b>{name}</b> لعب {card} ({pts} نقطة) في صف {row}',
    logPlayed: '<b>{name}</b> لعب {card} في صف {row}',
    logPassed: '<b>{name}</b> لم يجد ما يلعبه فمرّر دوره',
    logRoundKeeper: 'الجولة {n}: حارس الجولة ({name}) يقلب بطاقة الطقس',
    logEvent: 'حدث: <b>{name}</b>',
    logBonus: 'مكافأة الحدث ذهبت إلى البطاقات الموجودة على اللوحة',
    logNoProducers: 'لم يبقَ في الرزمة منتِجات لإضافتها',
    logPutProducer: '<b>{event}</b> وضع {card} في شبكة {name}',
    logTook: '<b>{event}</b> أخذ {card} من {name}',
    logStarved: '{card} مات جوعًا: لا {food} على لوحة {name}',
    logCascadeOk: 'انتهى الانهيار: كل كائن وجد غذاءه',
    logCascadeDeaths: 'انتهى الانهيار: مات {n} كائن',
    logCascadeDeathsOne: 'انتهى الانهيار: مات كائن واحد',
    logBoardEmpty: '<b>{name}</b>: اللوحة فارغة',
    logFullChain: '<b>{name}</b> ما زالت لديه سلسلة كاملة واقفة ({n} صفوف)',
    logRowsLeft: '<b>{name}</b> لديه {n} صفوف و{total} كائنًا',
    logRoundStart: '— الجولة {n} — حارس الجولة الآن {name}',
    logFinal: '<b>النتيجة النهائية:</b> {n1} {s1} — {n2} {s2}',
    howtoTitle: 'كيف تلعب',
    step1Title: 'ابنِ شبكة غذائية', step1Body: 'رتّب البطاقات في شبكة غذاء (منتِج ← مستهلك ← مفترس أعلى).',
    step2Title: 'اصمد أمام الجولات', step2Body: 'واجه 6 جولات من أحداث الطقس التي قد تساعد شبكتك أو تضرها.',
    step3Title: 'اجمع النقاط', step3Body: 'أبقِ كائناتك حية، واستفد من مكافأة السلسلة ومكافأة المحلّل، واحصل على أعلى نتيجة!',
    altProducer: 'منتِج', altPrimary: 'مستهلك أول', altApex: 'مفترس أعلى',
    fullRules: 'القواعد الكاملة', gotIt: 'فهمت',
    libTitle: 'مكتبة البطاقات', tabAll: 'الكل', tabProducers: 'المنتِجات', tabPrimary: 'المستهلكون الأوائل',
    tabSecondary: 'المستهلكون الثواني', tabApex: 'المفترسات العليا', tabRecyclers: 'المحلّلون',
    detailsTitle: 'تفاصيل البطاقة', type: 'النوع', points: 'النقاط', nothingOnBoard: 'لا شيء على هذه اللوحة',
    eventDeckTitle: 'رزمة الأحداث', drawEvent: 'اسحب حدثًا', drawEventLeft: 'اسحب حدثًا · باقي {n}',
    setTitle: 'الإعدادات', music: 'الموسيقى', sfx: 'المؤثرات الصوتية', language: 'اللغة',
    gameMode: 'نمط اللعب', newGameRow: 'لعبة جديدة', restart: 'إعادة',
    modeBot: 'العب ضد الخصم', modeDuo: 'لاعبان على نفس الجهاز',
    eyebrow: 'لعبة بطاقات من السافانا',
    lead: 'ابنِ شبكة غذائية تصمد أمام ست جولات من الطقس.',
    play: 'العب', howto: 'كيف تلعب', library: 'مكتبة البطاقات',
    rulesHTML: `
      <h3>التحضير</h3>
      <p>لاعبان متقابلان، ولكل واحد لوحته. كل لاعب يحمل 4 بطاقات، والباقي رزمة مشتركة في الوسط. أحد اللاعبين يكون حارس الجولة، وهو من يقلب بطاقة الطقس في كل جولة.</p>

      <h3>اللوحة</h3>
      <p>خمسة صفوف، من الأسفل إلى الأعلى:</p>
      <ol class="tier-list">
        <li><b>المنتِجات</b> — عشب الشوفان الأحمر، السنط، الشجيرة، المارولا <span>نقطة واحدة</span></li>
        <li><b>المستهلكون الأوائل</b> — الغزال، الحمار الوحشي <span>نقطتان</span></li>
        <li><b>المستهلكون الثواني</b> — البابون، الضبع، الكلب البري <span>3 نقاط</span></li>
        <li><b>المفترسات العليا</b> — الفهد، الأسد <span>4 نقاط</span></li>
        <li><b>الكانسات والمحلّلون</b> — النسر، النمل الأبيض <span>نقطتان</span></li>
      </ol>
      <p>كل بطاقة تُظهر ماذا تأكل، ومن يأكلها، وعدد نقاطها.</p>

      <h3>الجولة</h3>
      <ol class="rules-steps">
        <li><b>النمو:</b> كل لاعب يلعب بطاقتين من يده. المنتِج ينزل مباشرة في الصف الأول. وأي كائن آخر لا ينزل إلا إذا كان غذاؤه موجودًا بالفعل على لوحة صاحبه.</li>
        <li><b>الطقس:</b> حارس الجولة يقلب بطاقة حدث، فتضرب اللوحتين معًا.</li>
        <li><b>الانهيار:</b> أي كائن لا يجد غذاءه على لوحته يموت ويخرج من اللوحة، والموت يصعد إلى أعلى: العشب يموت ← الحمار الوحشي يتضور ← الفهد يتضور ← الأسد يتضور.</li>
        <li>كل لاعب يسحب بطاقة واحدة من الرزمة.</li>
      </ol>
      <p>الكانسات (النسر والنمل الأبيض) استثناء: تأكل الجيف والبقايا، لذلك لا تتضور جوعًا أبدًا.</p>

      <h3>النقاط (بعد 6 جولات)</h3>
      <ul class="rules-score">
        <li>نقاط كل كائن ما زال واقفًا.</li>
        <li><b>+5</b> لسلسلة كاملة ما زالت واقفة (منتِج ← مستهلك أول ← مستهلك ثانٍ ← مفترس أعلى).</li>
        <li><b>+2</b> لوجود محلّل على اللوحة.</li>
      </ul>

      <h3>الفكرة</h3>
      <p>الحدث نفسه يضرب اللاعبين معًا. من بنى شبكة — أكثر من نبتة، وأكثر من حيوان يأكل الشيء نفسه — يبقى واقفًا. ومن بنى سلسلة واحدة يخسرها كلها من أول ضربة.</p>`,
  },
};

/* ---- translation helpers ---- */
function t(key, vars) {
  const pack = STR[LANG] || STR.en;
  let s = pack[key];
  if (s === undefined) s = STR.en[key];
  if (s === undefined) return key;
  if (vars) {
    Object.keys(vars).forEach((k) => {
      s = s.split('{' + k + '}').join(String(vars[k]));
    });
  }
  return s;
}

/* join a list of names the way the language does it */
const joinList = (arr) => (isAR() ? arr.join('، ') : arr.join(', '));
const joinOr = (arr) => (isAR() ? arr.join(' أو ') : arr.join(' or '));

/* ---- applying the language to the page ---- */
function applyStatic() {
  document.querySelectorAll('[data-i18n]').forEach((n) => {
    n.textContent = t(n.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-html]').forEach((n) => {
    n.innerHTML = t(n.dataset.i18nHtml);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((n) => {
    n.setAttribute('aria-label', t(n.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-title]').forEach((n) => {
    n.setAttribute('title', t(n.dataset.i18nTitle));
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((n) => {
    n.setAttribute('alt', t(n.dataset.i18nAlt));
  });
  document.title = isAR()
    ? 'SAVANNA WEB — لعبة بطاقات شبكة الغذاء في السافانا'
    : 'SAVANNA WEB — the savanna food web card game';
}

function paintLangControls() {
  document.querySelectorAll('.lang-opt').forEach((b) => {
    const on = b.dataset.lang === LANG;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

function applyLang(lang, opts) {
  LANG = lang === 'ar' ? 'ar' : 'en';
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* private mode */ }
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAR() ? 'rtl' : 'ltr';
  applyStatic();
  paintLangControls();
  if (!opts || !opts.silent) {
    if (typeof window.onLangChange === 'function') window.onLangChange();
  }
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('.lang-opt');
  if (!b) return;
  if (b.dataset.lang === LANG) return;
  applyLang(b.dataset.lang);
});

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAR() ? 'rtl' : 'ltr';
  applyStatic();
  paintLangControls();
});
