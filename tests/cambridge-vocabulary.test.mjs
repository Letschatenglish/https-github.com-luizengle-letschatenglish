import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../public/activities/vocabulary-highlighter.js', import.meta.url), 'utf8');
const helpers = source.slice(source.indexOf('function cleanTerm'), source.indexOf('function usefulMeaning'));
const show = source.slice(source.indexOf('async function showPopup'), source.indexOf('// LCE_CONTEXT_CLEANUP_V1'));

function harness(result = {}) {
  const nodes = new Map();
  const node = () => ({ textContent: '', innerHTML: '', hidden: true, setAttribute() {}, addEventListener() {} });
  const popup = { innerHTML: '', querySelector(selector) { if (!nodes.has(selector)) nodes.set(selector, node()); return nodes.get(selector); } };
  const context = vm.createContext({
    document: { createElement: () => popup, body: { appendChild() {} } },
    Node: { TEXT_NODE: 3 },
    blockedVocabularyNode: () => false, sourceLabel: () => 'Private lesson',
    positionVocabularyPopup() {}, cleanVocabularyPopupContext() {},
    lookupMeaning: async () => ({ word: 'walk', meaning: 'To move on foot.', phonetic: '/wɔːk/', ...result }),
  });
  vm.runInContext('let popup=null, pending=null, lookupSequence=0; function closePopup(){popup=null;}\n' + helpers + show, context);
  return { context, popup, nodes, async select(term) {
    context.metadata = { term, sentence: 'A private example sentence.', element: { nodeType: 1, closest() { return this; }, getBoundingClientRect() { return {}; } } };
    await vm.runInContext('showPopup(null, metadata)', context);
    return popup.innerHTML;
  } };
}

for (const term of ['walk', 'a bite to eat', 'give up', "one’s own", 'café & tea / 50% + #1?', 'a "quote" <tag>']) {
  test(`Cambridge URL safely preserves selected term: ${term}`, async () => {
    const h = harness();
    const html = await h.select(term);
    const href = html.match(/href="([^"]+)"/)[1].replaceAll('&#039;', "'").replaceAll('&amp;', '&');
    const url = new URL(href);
    assert.equal(url.origin, 'https://dictionary.cambridge.org');
    assert.equal(url.pathname, '/search/english/direct/');
    assert.deepEqual([...url.searchParams.keys()], ['q']);
    assert.equal(url.searchParams.get('q'), term.replaceAll('’', "'"));
    assert.equal(url.hash, '');
    assert.doesNotMatch(href, /private|sentence/i);
    assert.match(html, /target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"/);
    assert.match(html, /Check Cambridge Dictionary ↗/);
    assert.match(html, /opens in a new tab/);
  });
}

test('popup preserves primary controls and exact selection after contextual phrase resolution', async () => {
  const h = harness({ word: 'walk away' });
  const html = await h.select('walk');
  assert.match(html, /q=walk"/);
  assert.equal(h.nodes.get('.lce-word').textContent, '📇 walk away');
  assert.equal(h.nodes.get('#lceVocabularyMeaning').textContent, 'To move on foot.');
  assert.match(h.nodes.get('#lceVocabularyPhonetic').innerHTML, /Hear pronunciation/);
  assert.match(html, /A private example sentence/);
  assert.match(html, /id="lceVocabularySave"/);
  assert.match(html, /id="lceVocabularyCancel"/);
  const next = await h.select('a bite to eat');
  assert.match(next, /q=a%20bite%20to%20eat/);
});

test('lookup link remains available when primary definition is unavailable', async () => {
  const h = harness({ meaning: 'Definition temporarily unavailable.' });
  assert.match(await h.select('psychology'), /q=psychology/);
});

test('mobile and keyboard link uses native navigation within scroll area and inherits theme', () => {
  assert.match(source, /\.lce-cambridge-link\{[^}]*min-height:44px;[^}]*color:inherit;/);
  assert.match(source, /\.lce-cambridge-link:focus-visible/);
  assert.ok(source.indexOf('id="lceVocabularyCambridge"') < source.indexOf('<div class="lce-vocab-actions">'));
  assert.match(source, /document.addEventListener\("touchend",selectionFinished\)/);
  assert.match(source, /if \(popup.contains\(event.target\)\) return/);
  assert.doesNotMatch(source, /window.open|dblclick\.js|jquery|fetch\([^)]*cambridge/i);
});
