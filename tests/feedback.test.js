import { test } from 'node:test';
import assert from 'node:assert/strict';
import { norm, evaluateRead, align, marks, hint, letterErrors, RULE_HINTS } from '../js/feedback.js';

test('norm lowercases, strips spaces and stray punctuation', () => {
  assert.equal(norm('  Happ ier. '), 'happier');
  assert.equal(norm('Walked!'), 'walked');
});

test('align finds swaps, missing and extra letters', () => {
  const kinds = (a, b) => align(a, b).filter((o) => o.op !== 'same').map((o) => o.op);
  assert.deepEqual(kinds('kind', 'kidn'), ['swap']);
  assert.deepEqual(kinds('walked', 'walkd'), ['del']);
  assert.deepEqual(kinds('walk', 'wallk'), ['ins']);
  assert.deepEqual(kinds('nice', 'nise'), ['sub']);
  assert.deepEqual(kinds('copy', 'copy'), []);
});

test('marks highlight the wrong letters', () => {
  const mk = marks('happier', 'happyer');
  assert.deepEqual(mk.target.map((x) => x.ok), [true, true, true, true, false, true, true]);
  assert.equal(mk.read.find((x) => !x.ok).ch, 'y');
  const missing = marks('walked', 'walkd');
  assert.ok(missing.read.some((x) => x.missing));
});

const rule = (t, r) => hint(t, r).rule;

test('y to i rule', () => {
  assert.equal(rule('happier', 'happyer'), 'y-to-i');
  assert.equal(rule('copied', 'copyed'), 'y-to-i');
  assert.equal(rule('flies', 'flys'), 'y-to-i');
  assert.equal(rule('happiest', 'happyest'), 'y-to-i');
  assert.equal(rule('replies', 'replys'), 'y-to-i');
});

test('keep y before -ing', () => {
  assert.equal(rule('copying', 'copiing'), 'keep-y-ing');
  assert.equal(rule('copying', 'coping'), 'keep-y-ing');
});

test('double the consonant', () => {
  assert.equal(rule('patted', 'pated'), 'double');
  assert.equal(rule('patting', 'pating'), 'double');
});

test('week 5: double only when the end is stressed', () => {
  assert.equal(rule('forgetting', 'forgeting'), 'double');
  assert.match(hint('forgetting', 'forgeting').speak, /stressed/);
  assert.equal(rule('beginning', 'begining'), 'double');
  assert.equal(rule('preferred', 'prefered'), 'double');
  assert.equal(rule('forgotten', 'forgoten'), 'double');
  assert.equal(rule('beginner', 'beginer'), 'double');
  assert.equal(rule('footballer', 'footbaler'), 'double');
  assert.match(hint('patted', 'pated').speak, /Short vowel/);
  assert.equal(rule('limiting', 'limitting'), 'no-double');
  assert.equal(rule('gardening', 'gardenning'), 'no-double');
  assert.equal(rule('limited', 'limitted'), 'no-double');
  assert.equal(rule('limitation', 'limittation'), 'no-double');
  assert.match(hint('gardener', 'gardenner').speak, /isn't stressed/);
  assert.equal(rule('writing', 'writting'), 'no-double');
  assert.match(hint('reading', 'readding').speak, /Long vowel/);
  assert.equal(rule('writing', 'writeing'), 'drop-e-ing');
});

test('week 6: y making a short i sound', () => {
  assert.equal(rule('symbol', 'simbol'), 'y-for-i');
  assert.equal(rule('gym', 'gim'), 'y-for-i');
  assert.equal(rule('crystal', 'cristal'), 'y-for-i');
  assert.equal(rule('egypt', 'egipt'), 'y-for-i');
  assert.equal(rule('pyramid', 'piramid'), 'y-for-i');
  assert.notEqual(rule('happy', 'happi'), 'y-for-i'); // a final y isn't a short i
});

test('autumn 2 week 3: ou making a short u sound', () => {
  assert.equal(rule('young', 'yung'), 'ou-for-u');
  assert.equal(rule('touch', 'tuch'), 'ou-for-u');
  assert.equal(rule('double', 'dubble'), 'ou-for-u');
  assert.equal(rule('country', 'cuntry'), 'ou-for-u');
  assert.equal(rule('colour', 'color'), 'ou-for-u');
  assert.equal(rule('enough', 'enuf'), 'ou-for-u');
  assert.equal(rule('cousin', 'cusin'), 'ou-for-u');
  assert.equal(rule('countries', 'countrys'), 'y-to-i');
  assert.equal(rule('doubling', 'doubleing'), 'drop-e-ing');
  assert.notEqual(rule('touch', 'touck'), 'ou-for-u'); // the ou is right
});

test('autumn 2 week 4: prefixes dis- and mis-', () => {
  assert.equal(rule('disappoint', 'dissappoint'), 'prefix');
  assert.equal(rule('misspent', 'mispent'), 'prefix');
  assert.equal(rule('misshape', 'mishape'), 'prefix');
  assert.equal(rule('dishonest', 'mishonest'), 'prefix');
  assert.match(hint('disagree', 'dissagree').speak, /no more, no fewer/);
  assert.notEqual(rule('dislike', 'dislik'), 'prefix'); // the prefix is fine
  assert.match(hint('misguided', 'misguidded').speak, /Long vowel/);
});

test('autumn 2 week 5: prefixes sub- and tele-', () => {
  assert.equal(rule('telescope', 'telscope'), 'prefix');
  assert.equal(rule('telescope', 'tellescope'), 'extra-double');
  assert.equal(rule('submarine', 'summarine'), 'prefix');
  assert.equal(rule('television', 'telivision'), 'prefix');
  assert.equal(rule('dishonest', 'disonest'), 'prefix');
  assert.notEqual(rule('telegraph', 'telegraf'), 'prefix'); // the join is fine
  assert.notEqual(rule('replies', 'repplies'), 'prefix'); // re- words in other weeks aren't affected
});

test('autumn 2 week 6: prefixes super-, pre- and auto-', () => {
  assert.equal(rule('superman', 'supeman'), 'prefix');
  assert.equal(rule('supermarket', 'supemarket'), 'prefix');
  assert.equal(rule('preview', 'priview'), 'prefix');
  assert.equal(rule('autograph', 'autagraph'), 'prefix');
  assert.notEqual(rule('autograph', 'autogaph'), 'prefix'); // the join is fine
});

test('word already ends in e', () => {
  assert.equal(rule('nicer', 'niceer'), 'drop-e');
  assert.equal(rule('nicest', 'niceest'), 'drop-e');
});

test('endings and generic hints', () => {
  assert.equal(rule('walked', 'walkt'), 'ending');
  assert.equal(rule('kinder', 'kindest'), 'ending');
  assert.equal(rule('walk', 'walking'), 'ending');
  assert.equal(rule('walk', 'wallk'), 'extra-double');
  assert.equal(rule('kind', 'kidn'), 'swap');
  assert.equal(rule('nice', 'nise'), 'one-letter');
  assert.equal(rule('tries', 'tres'), 'missing');
  assert.equal(rule('happy', 'elephant'), 'different');
  assert.equal(rule('happy', ''), 'empty');
});

test('hints never reveal the whole word', () => {
  const words = ['forgetting', 'beginning', 'preferred', 'limiting', 'footballer', 'forgotten', 'beginner',
    'gardening', 'limited', 'writer', 'writing', 'reading', 'reader', 'cleaning', 'cleaner', 'prefer', 'gardener',
    'limitation', 'begin', 'forget', 'crystal', 'gym', 'hymn', 'mystery', 'myth', 'pyramid', 'symbol', 'syrup',
    'consider', 'describe', 'disappear', 'eight', 'exercise', 'continue', 'different', 'early', 'eighth', 'experience',
    'decide', 'difficult', 'earth', 'enough', 'experiment', 'extreme', 'forward', 'famous', 'favourite',
    'accident', 'answer', 'believe', 'breathe', 'business', 'house', 'glass', 'letter', 'skipped', 'friday', 'sunday', 'january', 'february',
    'typical', 'egypt', 'bicycle', 'cymbals', 'cylinder', 'gymnast', 'gymnastics', 'oxygen', 'crypt', 'lyrics', 'lynx', 'flies', 'copy', 'copier', 'happiest', 'nicest', 'tries', 'copying', 'happy', 'nice', 'pat',
    'young', 'touch', 'double', 'trouble', 'country', 'courage', 'encourage', 'colour', 'couple', 'southern', 'cousins', 'nourish', 'countries', 'rough', 'cousin', 'doubling', 'touched', 'youngster', 'troubling',
    'disappoint', 'disgrace', 'disguise', 'dishearten', 'dishonest', 'disagree', 'disobey', 'dislike', 'disrespect', 'misbehave', 'misunderstand', 'misconduct', 'misguided', 'mislead', 'misunderstood', 'misdeed', 'misuse', 'misfire', 'misspent', 'misplace',
    'redo', 'reappear', 'reassure', 'return', 'telescope', 'rearrange', 'refresh', 'redecorate', 'recount', 'telesales', 'reassess', 'subheading', 'submarine', 'subdivide', 'telegraph', 'submerge', 'subject', 'telepathy', 'teletext', 'television',
    'supermarket', 'superman', 'superstar', 'supercar', 'prehistoric', 'supermodel', 'supernatural', 'supernova', 'superstition', 'predate', 'autobiography', 'automate', 'autograph', 'autonomy', 'precaution', 'preface', 'predetermined', 'prefix', 'precondition', 'preview',
    'accident', 'accidentally', 'actual', 'actually', 'appear', 'build', 'calendar', 'address', 'arrive', 'breath', 'busy', 'caught', 'centre', 'century', 'certain', 'circle', 'complete',
    'replies', 'copied', 'happier', 'nicer', 'patted', 'patting', 'walked', 'kinder', 'walk', 'kind'];
  const misspell = (w) => w.slice(0, -1);
  for (const w of words) {
    if (w === 'letter') continue; // hints say "a letter" in the ordinary sense
    const h = hint(w, misspell(w));
    assert.ok(!new RegExp(`\\b${w}\\b`).test(h.speak.toLowerCase()), `${w}: ${h.speak}`);
  }
});

test('evaluateRead: exact letters decide, unclear readings ask for a neater go', () => {
  assert.deepEqual(evaluateRead('beginning', 'beginning'), { status: 'correct', read: 'beginning' });
  assert.equal(evaluateRead('beginning', ' Beginning. ').status, 'correct');
  assert.deepEqual(evaluateRead('walk', 'walc'), { status: 'wrong', read: 'walc' });
  assert.equal(evaluateRead('walk', 'walc', true).status, 'unclear');
  assert.equal(evaluateRead('walk', '').status, 'empty');
  assert.equal(hint('walk', evaluateRead('walk', 'walc').read).rule, 'one-letter');
});

test('letterErrors counts how many letters are out', () => {
  assert.equal(letterErrors('walk', 'walk'), 0);
  assert.equal(letterErrors('walk', 'walc'), 1);
  assert.equal(letterErrors('patted', 'pated'), 1);
  assert.equal(letterErrors('happier', 'happyer'), 1);
  assert.equal(letterErrors('kind', 'kidn'), 2);
  assert.equal(letterErrors('forgetting', 'forgeting'), 1);
  assert.equal(letterErrors('February', 'Febuary'), 1);
  assert.ok(letterErrors('happy', 'elephant') > 2);
});

test('rule hints are kept for near misses; plain slips are not rule hints', () => {
  assert.ok(RULE_HINTS.has(rule('patted', 'pated')));
  assert.ok(RULE_HINTS.has(rule('happier', 'happyer')));
  assert.ok(RULE_HINTS.has(rule('gym', 'gim')));
  assert.ok(!RULE_HINTS.has(rule('walk', 'walc')));
  assert.ok(!RULE_HINTS.has(rule('kind', 'kidn')));
});
