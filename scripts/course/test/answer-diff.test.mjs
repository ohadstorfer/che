// What the error sheet says was wrong (src/lib/answer-diff.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clauseEnglish, diffAnswer, diffSentence, inLines } from '../../../src/lib/answer-diff.ts';

const text = (spans) => spans.map((s) => (s.br ? '\n' : '') + s.text).join('');
const marks = (spans) => spans.filter((s) => s.mark).map((s) => s.text);

test('a word left out is the only thing marked', () => {
  const d = diffAnswer('Otro café', ['—Otro café, gracias.']);
  assert.equal(d.title, 'You missed one word');
  assert.equal(text(d.target), 'Otro café, gracias.');
  assert.deepEqual(marks(d.target), ['gracias']);
  assert.deepEqual(marks(d.given), []);
  assert.deepEqual(d.missing, [{ at: 2, text: 'gracias' }]);
});

test('a spare word', () => {
  const d = diffAnswer('Soy un médico', ['Soy médico.']);
  assert.equal(d.title, 'One extra word');
  assert.deepEqual(marks(d.given), ['un']);
  assert.deepEqual(d.wrong, [1]);
  assert.deepEqual(d.missing, []);
});

test('a word swapped for another marks both, and leaves no hole', () => {
  const d = diffAnswer('tengo sed hoy', ['Tengo hambre hoy.']);
  assert.equal(d.title, 'One word is different');
  assert.deepEqual(marks(d.given), ['sed']);
  assert.deepEqual(marks(d.target), ['hambre']);
  assert.deepEqual(d.missing, []);
});

test('word order', () => {
  const d = diffAnswer('un grande café', ['Un café grande.']);
  assert.equal(d.title, 'Check the word order');
  assert.deepEqual(marks(d.given), ['grande', 'café']);
  const moved = diffAnswer('hoy quiero un café con leche', ['Quiero un café con leche hoy.']);
  assert.deepEqual(marks(moved.given), ['Hoy']);
});

test('little in common: no marks, no claim', () => {
  const d = diffAnswer('la casa verde', ['Quiero un café.']);
  assert.equal(d.title, null);
  assert.deepEqual([...marks(d.given), ...marks(d.target), ...d.wrong, ...d.missing], []);
});

test('a missing word and a spare one elsewhere make no single claim', () => {
  const d = diffAnswer('yo quiero café hoy', ['Quiero un café hoy.']);
  assert.equal(d.title, null);
  assert.deepEqual(marks(d.given), ['Yo']);
  assert.deepEqual(d.missing, [{ at: 2, text: 'un' }]);
});

test('one word is compared by its letters, unless it is another word', () => {
  const d = diffAnswer('abuelo', ['abuela']);
  assert.equal(d.title, 'One letter is off');
  assert.deepEqual(d.wrong, [5]);
  assert.equal(text(d.target), 'abuela');
  assert.deepEqual(marks(d.target), ['a']);
  assert.equal(diffAnswer('tengo', ['tenés']).title, null);
  assert.equal(diffAnswer('ano', ['año']).title, 'One letter is off');
});

test('accents are not mistakes', () => {
  const d = diffAnswer('tenes un cafe', ['¿Tenés un café o un mate?']);
  assert.ok(!marks(d.target).includes('Tenés'));
});

test('the nearest accepted answer is the one shown', () => {
  const s = { es: '¿Cuánto salen?', es_alt: ['¿Cuánto cuestan los dos?'], en: '', en_alt: [], tokens: [], form_ids: [] };
  const tiles = ['cuánto', 'cuestan', 'los', 'dos', 'salen'];
  assert.equal(text(diffSentence(['cuánto', 'cuestan', 'dos'], s, { tiles }).target), '¿Cuánto cuestan los dos?');
  assert.equal(text(diffSentence(['cuánto', 'cuestan', 'dos'], s, { byEar: true, tiles }).target), '¿Cuánto salen?');
});

test('a dialogue is a line a speaker', () => {
  const d = diffAnswer('¿otro café? sí', ['—¿Otro café? —Sí, gracias.']);
  assert.equal(text(d.target), '¿Otro café?\nSí, gracias.');
  assert.equal(inLines('—A? —B.'), 'A?\nB.');
});

test('a marked word keeps its line and its punctuation unmarked', () => {
  const d = diffAnswer('¿otro café? no gracias', ['—¿Otro café? —Sí, gracias.']);
  assert.equal(text(d.target), '¿Otro café?\nSí, gracias.');
  assert.deepEqual(marks(d.target), ['Sí']);
});

test("a clause's English only when it lines up", () => {
  const s = { es: '—¿Otro café o un agua? —Otro café, gracias.', en: '—Another coffee or a water? —Another coffee, thanks.' };
  assert.equal(clauseEnglish(s, 1), 'Another coffee, thanks.');
  assert.equal(clauseEnglish({ ...s, en: 'One sentence.' }, 1), null);
});

test('an accepted answer her tiles cannot spell is never shown as the correct one', () => {
  const s = { es: 'Compré medialunas para el mate.', es_alt: [], en: 'I bought medialunas to have with the mate.', en_alt: ['I got some croissants to go with the mate.'], tokens: [], form_ids: [] };
  const tiles = ['I', 'bought', 'medialunas', 'to', 'have', 'with', 'the', 'mate', 'got', 'some', 'go'];
  const d = diffSentence(['I', 'got', 'some', 'medialunas', 'to', 'go', 'with', 'the', 'mate'], s, { side: 'en', tiles });
  assert.equal(text(d.target), s.en);
});
