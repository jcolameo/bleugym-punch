import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSrc, deviceType } from '../src/logic/env.js';

test('parseSrc: gültige Quelle (Session.src)', () => {
  assert.equal(parseSrc('?src=poster'), 'poster');
  assert.equal(parseSrc('?src=Hangtag_2'), 'hangtag_2');
  assert.equal(parseSrc('?x=1&src=shirt-back'), 'shirt-back');
});

test('parseSrc: fehlend oder ungültig → direkt', () => {
  assert.equal(parseSrc(''), 'direkt');
  assert.equal(parseSrc('?src='), 'direkt');
  assert.equal(parseSrc('?src=<script>'), 'direkt');
  assert.equal(parseSrc('?src=' + 'a'.repeat(33)), 'direkt');
  assert.equal(parseSrc('?src=a b'), 'direkt');
});

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  desktop: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

test('deviceType', () => {
  assert.equal(deviceType(UA.iphone), 'ios');
  assert.equal(deviceType(UA.android), 'android');
  assert.equal(deviceType(UA.desktop), 'other');
  assert.equal(deviceType(''), 'other');
});
