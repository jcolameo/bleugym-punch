// Prüft die Linkliste aus src/config.js gegen contracts/link-hierarchy.md (L1–L4).
// Reine Datenprüfung: kein DOM, kein Browser.

import test from 'node:test';
import assert from 'node:assert/strict';
import { LINKS } from '../src/config.js';

const ERWARTET = [
  { label: 'Gratis Probetraining', url: 'https://www.bleugym.ch/probetraining', target: 'probetraining', primary: true },
  { label: 'Shop', url: 'https://www.bleugym.ch/category/all-products', target: 'shop' },
  { label: 'Webseite', url: 'https://www.bleugym.ch/', target: 'website' },
  { label: 'Folge uns auf Instagram', url: 'https://www.instagram.com/bleu_gym/', target: 'instagram' },
];

test('genau vier Links in der Reihenfolge aus FR-001', () => {
  assert.equal(LINKS.length, 4);
  assert.deepEqual(LINKS.map(l => l.target), ['probetraining', 'shop', 'website', 'instagram']);
});

test('Beschriftungen und Ziele stimmen exakt mit FR-001 überein', () => {
  for (const [i, soll] of ERWARTET.entries()) {
    assert.equal(LINKS[i].label, soll.label, `Position ${i + 1}: Beschriftung`);
    assert.equal(LINKS[i].url, soll.url, `Position ${i + 1}: Ziel`);
  }
});

test('genau ein Link ist primär, und zwar das Probetraining', () => {
  const primaer = LINKS.filter(l => l.primary === true);
  assert.equal(primaer.length, 1);
  assert.equal(primaer[0].target, 'probetraining');
});

test('Instagram übergibt keine Spielwerte und keine Parameter', () => {
  const insta = LINKS.find(l => l.target === 'instagram');
  assert.ok(insta);
  assert.equal(insta.url.includes('?'), false);
  assert.equal(insta.url.includes('#'), false);
  assert.equal(/\d{3,}/.test(insta.url), false);
});

test('keine doppelten Ziele oder URLs', () => {
  assert.equal(new Set(LINKS.map(l => l.target)).size, LINKS.length);
  assert.equal(new Set(LINKS.map(l => l.url)).size, LINKS.length);
});
