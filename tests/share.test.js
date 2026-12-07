// Prüft die reinen Teilen-Funktionen aus src/logic/share.js (contracts/share.md).
// Kein DOM, kein navigator: nur Text und URL.

import test from 'node:test';
import assert from 'node:assert/strict';
import { shareText, publicUrl } from '../src/logic/share.js';

test('shareText nennt den Rekord mit Schweizer Tausendertrennung', () => {
  assert.equal(shareText(6305), "Mein Highscore bei BLEU GYM Punch: 6'305 Punkte. Schaffst du mehr?");
});

test('shareText bei Rekord 0', () => {
  assert.equal(shareText(0), 'Mein Highscore bei BLEU GYM Punch: 0 Punkte. Schaffst du mehr?');
});

test('shareText behandelt negative Werte und NaN wie 0', () => {
  const null_ = 'Mein Highscore bei BLEU GYM Punch: 0 Punkte. Schaffst du mehr?';
  assert.equal(shareText(-5), null_);
  assert.equal(shareText(NaN), null_);
  assert.equal(shareText(undefined), null_);
});

test('shareText rundet Nachkommastellen ab', () => {
  assert.equal(shareText(1234.9), "Mein Highscore bei BLEU GYM Punch: 1'234 Punkte. Schaffst du mehr?");
});

test('publicUrl verwirft Query und Hash', () => {
  assert.equal(publicUrl('https://h/p/?src=shirt&debug=1#x'), 'https://h/p/');
  assert.equal(publicUrl('https://h/p?ar=mindar'), 'https://h/p');
});

test('publicUrl lässt eine URL ohne Parameter unverändert', () => {
  assert.equal(publicUrl('https://h/p'), 'https://h/p');
  assert.equal(publicUrl('https://h/p/'), 'https://h/p/');
});
