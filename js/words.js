// Word lists and settings, persisted in localStorage.

const KEY = 'bee-spellings-v1';

const y3Week4 = [
  ['flies', 'A bee flies from flower to flower.'],
  ['copy', 'Please copy the sentence into your book.'],
  ['copier', 'The school copier printed our worksheets.'],
  ['happiest', 'My birthday was the happiest day of the year.'],
  ['nicest', 'That is the nicest picture you have drawn.'],
  ['tries', 'She always tries her best.'],
  ['copying', 'He is copying the words carefully.'],
  ['happy', 'The bee is happy in the sunshine.'],
  ['nice', 'It is a nice day for a picnic.'],
  ['pat', 'You can pat the friendly dog.'],
  ['replies', 'Tom always replies to his letters.'],
  ['copied', 'I copied the spelling neatly.'],
  ['happier', 'I feel happier after a hug.'],
  ['nicer', 'This cake is even nicer than the last one.'],
  ['patted', 'She patted the cat gently.'],
  ['patting', 'He is patting the puppy on the head.'],
  ['walked', 'We walked to school this morning.'],
  ['kinder', 'Try to be kinder to each other.'],
  ['walk', 'Let us walk to the park.'],
  ['kind', 'It was kind of you to help.'],
];

const y3Week5 = [
  ['forgetting', 'I keep forgetting my PE kit.'],
  ['beginning', 'The beginning of the story was exciting.'],
  ['preferred', 'She preferred apples to bananas.'],
  ['limiting', 'Mum is limiting my screen time.'],
  ['footballer', 'The footballer scored a goal.'],
  ['forgotten', 'I have forgotten my lunchbox.'],
  ['beginner', 'He is a beginner at swimming.'],
  ['gardening', 'Grandad loves gardening in the spring.'],
  ['limited', 'There are only a limited number of tickets.'],
  ['writer', 'The writer made up a funny story.'],
  ['writing', 'I am writing a letter to my friend.'],
  ['reading', 'We are reading a book about bees.'],
  ['reader', 'She is a very good reader.'],
  ['cleaning', 'We are cleaning the classroom.'],
  ['cleaner', 'The cleaner mopped the floor.'],
  ['prefer', 'I prefer honey to jam.'],
  ['gardener', 'The gardener planted some flowers.'],
  ['limitation', 'Being tired was the only limitation on our fun.'],
  ['begin', 'Let us begin the race!'],
  ['forget', 'Do not forget your coat.'],
];

const y3Week6 = [
  ['crystal', 'The crystal sparkled in the sunlight.'],
  ['gym', 'We have PE in the school gym.'],
  ['hymn', 'We sang a hymn in assembly.'],
  ['mystery', 'The detective solved the mystery.'],
  ['myth', 'The story about the dragon is an old myth.'],
  ['pyramid', 'The Egyptians built a huge pyramid.'],
  ['symbol', 'A heart is a symbol of love.'],
  ['syrup', 'I poured syrup on my pancakes.'],
  ['typical', 'It was a typical rainy Monday.'],
  ['Egypt', 'The pyramids are in Egypt.'],
  ['bicycle', 'I rode my bicycle to the park.'],
  ['cymbals', 'He crashed the cymbals in the band.'],
  ['cylinder', 'A tin of beans is shaped like a cylinder.'],
  ['gymnast', 'The gymnast did a cartwheel.'],
  ['gymnastics', 'She goes to gymnastics on Saturdays.'],
  ['oxygen', 'We need oxygen to breathe.'],
  ['crypt', 'The old church has a crypt under the floor.'],
  ['lyrics', 'I know all the lyrics to that song.'],
  ['lynx', 'A lynx is a wild cat with tufty ears.'],
];

const y3Week7 = [
  ['replies', 'Tom always replies to his letters.'],
  ['copied', 'I copied the spelling neatly.'],
  ['happier', 'I feel happier after a hug.'],
  ['accident', 'I spilt my drink by accident.'],
  ['answer', 'Put up your hand to answer the question.'],
  ['believe', 'I believe you can do it!'],
  ['breathe', 'Take a deep breath, then breathe out slowly.'],
  ['business', 'My aunt runs a cake business.'],
  ['house', 'We live in a house with a red door.'],
  ['glass', 'Pour the water into a glass.'],
  ['letter', 'I wrote a letter to Grandma.'],
  ['skipped', 'She skipped all the way to school.'],
  ['Friday', 'We have our spelling test on Friday.'],
  ['Sunday', 'On Sunday we went to the beach.'],
  ['January', 'January is the first month of the year.'],
  ['February', 'February is the shortest month.'],
  ['crystal', 'The crystal sparkled in the sunlight.'],
  ['gym', 'We have PE in the school gym.'],
  ['hymn', 'We sang a hymn in assembly.'],
  ['mystery', 'The detective solved the mystery.'],
];

const y3Autumn2Week2 = [
  ['consider', 'Please consider what you want to write.'],
  ['describe', 'Can you describe the monster?'],
  ['disappear', 'The magician made the rabbit disappear.'],
  ['eight', 'A spider has eight legs.'],
  ['exercise', 'Running is good exercise.'],
  ['continue', 'Continue reading to the end of the page.'],
  ['different', 'Every snowflake is different.'],
  ['early', 'We got up early to see the sunrise.'],
  ['eighth', 'She came eighth in the race.'],
  ['experience', 'Visiting the zoo was a great experience.'],
  ['decide', 'I can never decide which ice cream to choose.'],
  ['difficult', 'The puzzle was difficult but fun.'],
  ['earth', 'The earth goes around the sun.'],
  ['enough', 'Have you had enough to eat?'],
  ['experiment', 'We did a science experiment with magnets.'],
  ['extreme', 'Penguins can live in extreme cold.'],
  ['forward', 'Take one step forward.'],
  ['famous', 'The singer is very famous.'],
  ['favourite', 'Blue is my favourite colour.'],
  ['February', 'February is the shortest month.'],
];

const y3Autumn2Week3 = [
  ['young', 'The young bird learned to fly.'],
  ['touch', 'Please do not touch the paint.'],
  ['double', 'I had a double scoop of ice cream.'],
  ['trouble', 'The naughty puppy got into trouble.'],
  ['country', 'France is a country in Europe.'],
  ['courage', 'It takes courage to try something new.'],
  ['encourage', 'We cheer to encourage our team.'],
  ['colour', 'Yellow is the colour of the sun.'],
  ['couple', 'I ate a couple of biscuits.'],
  ['southern', 'Penguins live in the southern part of the world.'],
  ['cousins', 'My cousins came to stay for the weekend.'],
  ['enough', 'Is there enough cake for everyone?'],
  ['nourish', 'Healthy food will nourish your body.'],
  ['countries', 'We visited two countries on holiday.'],
  ['rough', 'The bark of the tree feels rough.'],
  ['cousin', 'My cousin is the same age as me.'],
  ['doubling', 'The number of bees is doubling every week.'],
  ['touched', 'She touched the soft fur of the rabbit.'],
  ['youngster', 'The youngster rode a scooter to school.'],
  ['troubling', 'Something was troubling the sad dragon.'],
];

const y3Autumn2Week4 = [
  ['disappoint', 'I did not want to disappoint my teacher.'],
  ['disgrace', 'Leaving litter in the park is a disgrace.'],
  ['disguise', 'The spy wore a clever disguise.'],
  ['dishearten', 'Do not let one mistake dishearten you.'],
  ['dishonest', 'It is dishonest to tell lies.'],
  ['disagree', 'We sometimes disagree about which game to play.'],
  ['disobey', 'The puppy likes to disobey and run off.'],
  ['dislike', 'I dislike cold, soggy chips.'],
  ['disrespect', 'Talking while others speak shows disrespect.'],
  ['misbehave', 'The monkeys misbehave at feeding time.'],
  ['misunderstand', 'Please ask if you misunderstand the question.'],
  ['misconduct', 'The player was sent off for misconduct.'],
  ['misguided', 'The misguided bee flew into the window.'],
  ['mislead', 'A wrong signpost can mislead travellers.'],
  ['misunderstood', 'I misunderstood and went to the wrong room.'],
  ['misdeed', 'The fox was sorry for his misdeed.'],
  ['misuse', 'Do not misuse the scissors.'],
  ['misfire', 'The water pistol began to misfire.'],
  ['misspent', 'He wished he had not misspent his pocket money.'],
  ['misplace', 'I often misplace my pencil case.'],
];

const y3Autumn2Week5 = [
  ['redo', 'I had to redo my sum because it was wrong.'],
  ['reappear', 'The sun will reappear after the rain.'],
  ['reassure', 'Mum gave me a hug to reassure me.'],
  ['return', 'Please return your library book on time.'],
  ['telescope', 'We looked at the moon through a telescope.'],
  ['rearrange', 'Let us rearrange the chairs into a circle.'],
  ['refresh', 'A cold drink will refresh you after the race.'],
  ['redecorate', 'We are going to redecorate my bedroom.'],
  ['recount', 'Can you recount what happened on the trip?'],
  ['telesales', 'My uncle works in telesales, selling things on the phone.'],
  ['reassess', 'The teacher will reassess our reading next term.'],
  ['subheading', 'Write a subheading above each paragraph.'],
  ['submarine', 'The submarine dived deep under the sea.'],
  ['subdivide', 'We can subdivide the class into small groups.'],
  ['telegraph', 'Long ago, people sent messages by telegraph.'],
  ['submerge', 'Hippos submerge themselves in the river to keep cool.'],
  ['subject', 'Science is my favourite subject.'],
  ['telepathy', 'I wish I had telepathy so I could read minds.'],
  ['teletext', 'Grandad used to read the news on teletext.'],
  ['television', 'We watched a film on the television.'],
];

const y3Autumn2Week6 = [
  ['supermarket', 'We buy our food at the supermarket.'],
  ['superman', 'My little brother dressed up as superman.'],
  ['superstar', 'The singer became a superstar.'],
  ['supercar', 'A shiny red supercar zoomed past.'],
  ['prehistoric', 'Dinosaurs lived in prehistoric times.'],
  ['supermodel', 'The supermodel walked down the catwalk.'],
  ['supernatural', 'The story was about a supernatural ghost.'],
  ['supernova', 'A supernova is a giant exploding star.'],
  ['superstition', 'It is a superstition that black cats are unlucky.'],
  ['predate', 'Some trees predate the castle by hundreds of years.'],
  ['autobiography', 'She wrote an autobiography about her own life.'],
  ['automate', 'Robots can automate jobs in a factory.'],
  ['autograph', 'The footballer signed his autograph for me.'],
  ['autonomy', 'Older children are given more autonomy.'],
  ['precaution', 'Wear a helmet as a precaution.'],
  ['preface', 'The preface is at the start of the book.'],
  ['predetermined', 'The route of the race was predetermined.'],
  ['prefix', 'Super is a prefix that means above.'],
  ['precondition', 'Tidying up is a precondition for playtime.'],
  ['preview', 'We watched a preview of the new film.'],
];

const y3Autumn2Week7 = [
  ['accident', 'I spilt my drink by accident.'],
  ['accidentally', 'I accidentally stepped on the cat\'s tail.'],
  ['answer', 'Put up your hand to answer the question.'],
  ['believe', 'I believe you can do it!'],
  ['breathe', 'Take a deep breath, then breathe out slowly.'],
  ['business', 'My aunt runs a cake business.'],
  ['actual', 'This is the actual sword a knight used.'],
  ['actually', 'I thought it would rain, but actually it was sunny.'],
  ['appear', 'Stars appear in the sky at night.'],
  ['bicycle', 'I rode my bicycle to the park.'],
  ['build', 'Let us build a sandcastle.'],
  ['calendar', 'Christmas Day is circled on the calendar.'],
  ['address', 'Write your address on the envelope.'],
  ['arrive', 'Santa will arrive on Christmas Eve.'],
  ['breath', 'Hold your breath under the water.'],
  ['busy', 'The bees are busy making honey.'],
  ['caught', 'I caught the ball with one hand.'],
  ['centre', 'The fountain is in the centre of the town.'],
  ['century', 'A century is one hundred years.'],
  ['certain', 'Are you certain you locked the door?'],
  ['circle', 'Sit in a circle on the carpet.'],
  ['complete', 'I need one more piece to complete the jigsaw.'],
];

const builtInLists = () => [
  {
    id: 'y3-autumn1-week4',
    name: 'Y3 Autumn 1 – Week 4',
    note: 'Adding -ing, -ed, -er and -est. A final y changes to i before -es, -ed, -er and -est, but stays before -ing (no double i!).',
    words: y3Week4.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn1-week5',
    name: 'Y3 Autumn 1 – Week 5',
    note: 'Adding -ing, -ed, -er and -en to longer words. If the end of the word is stressed (for-GET, be-GIN), double the last letter: forgetting. If it isn\'t (GAR-den, LIM-it), just add the ending: gardening.',
    words: y3Week5.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn1-week6',
    name: 'Y3 Autumn 1 – Week 6',
    note: 'The letter y making a short i sound, in the middle of a word: gym, myth, crystal, Egypt.',
    words: y3Week6.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn1-week7',
    name: 'Y3 Autumn 1 – Week 7',
    note: 'Revision of words from earlier weeks, plus some tricky words to learn by heart: answer, believe, business, February.',
    words: y3Week7.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week2',
    name: 'Y3 Autumn 2 – Week 2',
    note: 'Tricky words to learn by heart. Look carefully at the hard part of each word: consider, eighth, favourite, February.',
    words: y3Autumn2Week2.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week3',
    name: 'Y3 Autumn 2 – Week 3',
    note: 'The letters ou making a short u sound: young, touch, double, country.',
    words: y3Autumn2Week3.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week4',
    name: 'Y3 Autumn 2 – Week 4',
    note: 'Adding the prefixes dis- and mis-. Just add the prefix to the front: the rest of the word doesn\'t change (dis + appoint = disappoint, mis + spent = misspent).',
    words: y3Autumn2Week4.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week5',
    name: 'Y3 Autumn 2 – Week 5',
    note: 'The prefixes re- (again or back), sub- (under) and tele- (far away). Add the prefix to the front: the rest of the word doesn\'t change (re + appear = reappear, tele + scope = telescope).',
    words: y3Autumn2Week5.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week6',
    name: 'Y3 Autumn 2 – Week 6',
    note: 'The prefixes super- (above or more than), pre- (before) and auto- (self). Add the prefix to the front: the rest of the word doesn\'t change (super + market = supermarket, pre + view = preview).',
    words: y3Autumn2Week6.map(([w, sentence]) => ({ w, sentence })),
  },
  {
    id: 'y3-autumn2-week7',
    name: 'Y3 Autumn 2 – Week 7',
    note: 'Tricky words to learn by heart. Look carefully at the hard part of each word: accidentally, believe, business, caught, centre.',
    words: y3Autumn2Week7.map(([w, sentence]) => ({ w, sentence })),
  },
];

export function defaultConfig() {
  return {
    version: 1,
    selectedListIds: ['y3-autumn2-week7'], // the list being practised (one at a time)
    activeListId: 'y3-autumn2-week7', // the list open for editing in Grown-ups
    perGo: 10,
    fingerMode: 'auto',
    readSentence: true,
    childName: '',
    shareSamples: true, // let the reader save pictures of the written words (Grown-ups can turn off)
    voiceURI: '',
    rate: 0.9,
    lists: builtInLists(),
    removedBuiltIns: [],
    stats: {},
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const cfg = { ...defaultConfig(), ...JSON.parse(raw) };
      // Bring in built-in lists added since this device last saved (unless a grown-up deleted them).
      for (const l of builtInLists()) {
        if (!cfg.lists.some((x) => x.id === l.id) && !cfg.removedBuiltIns.includes(l.id)) cfg.lists.push(l);
      }
      // Older saves picked a single list to practise.
      if (!Array.isArray(JSON.parse(raw).selectedListIds)) cfg.selectedListIds = [cfg.activeListId];
      tidySelection(cfg);
      return cfg;
    }
  } catch { /* fall through to defaults */ }
  return defaultConfig();
}

export function save(cfg) {
  try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* private mode etc. */ }
}

export function isBuiltIn(id) {
  return builtInLists().some((l) => l.id === id);
}

export function activeList(cfg) {
  return cfg.lists.find((l) => l.id === cfg.activeListId) || cfg.lists[0];
}

export function parseWords(text) {
  return String(text)
    .split(/[\s,;]+/)
    .map((w) => w.trim().replace(/^[^\p{L}']+|[^\p{L}']+$/gu, ''))
    .filter(Boolean);
}

export function newId() {
  return 'list-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Record a go: 2 = right first time without peeking, 1 = got there, 0 = not yet.
// `last` is the first go of the latest session (it decides the Tricky words);
// `goes` and `firstRight` are the tally shown under Grown-ups.
export function record(cfg, listId, word, score, firstGo = true) {
  const s = (cfg.stats[listId] ||= {});
  const w = (s[word] ||= { seen: 0, best: 0, last: 0 });
  w.seen++;
  w.goes = (w.goes || 0) + 1;
  if (score === 2) w.firstRight = (w.firstRight || 0) + 1;
  if (firstGo) w.last = score;
  w.best = Math.max(w.best, score);
}

// When each word was last given to practise, so new goes start with the ones shown longest ago.
export function markShown(cfg, listId, word) {
  const s = (cfg.stats[listId] ||= {});
  (s[word] ||= { seen: 0, best: 0, last: 0 }).shownAt = Date.now();
  save(cfg);
}

// Keep the selection pointing at one list that exists (one set of words at a time).
export function tidySelection(cfg) {
  cfg.selectedListIds = cfg.selectedListIds.filter((id) => cfg.lists.some((l) => l.id === id)).slice(0, 1);
  if (!cfg.selectedListIds.length && cfg.lists.length) cfg.selectedListIds = [cfg.lists[0].id];
}

export function selectedLists(cfg) {
  return cfg.lists.filter((l) => cfg.selectedListIds.includes(l.id));
}

// Every word in the selected lists (a word in two lists is only practised once).
export function practiceWords(cfg) {
  const seen = new Set();
  const out = [];
  for (const l of selectedLists(cfg)) {
    for (const x of l.words) {
      const key = x.w.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push({ w: x.w.trim(), sentence: x.sentence, say: x.say, listId: l.id });
    }
  }
  return out;
}

export function trickyWords(cfg) {
  return practiceWords(cfg).filter((x) => cfg.stats[x.listId]?.[x.w]?.last < 2);
}
