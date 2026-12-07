import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSrc, deviceType, isInAppBrowser } from '../src/logic/env.js';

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

// In-App-Browser (data-model.md Session.inAppBrowser, research R3)
const INAPP = {
  'Instagram iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 336.0.3.18.99 (iPhone14,5; iOS 17_5; de_CH; de; scale=3.00; 1170x2532; 618283435)',
  'Instagram Android': 'Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.6478.71 Mobile Safari/537.36 Instagram 337.0.0.35.102 Android',
  'Facebook iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/470.0.0.40.94;FBBV/609882498;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.5;FBSS/3;FBCR/;FBID/phone;FBLC/de_DE;FBOP/80]',
  'Facebook Android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A.240705.005; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.6478.122 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/473.0.0.42.81;]',
  'TikTok iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly_35.1.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/de Region/CH BytedanceWebview/d8a21c6',
  'Line': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.10.0',
  'Snapchat': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Snapchat/13.0.0.45 (like Safari/8618.2.12.10.9, panda)',
  'LinkedIn': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.30.1800',
};
const BROWSER = {
  'Safari iOS': UA.iphone,
  'Chrome Android': UA.android,
  'Chrome iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.153 Mobile/15E148 Safari/604.1',
  'Firefox Android': 'Mozilla/5.0 (Android 14; Mobile; rv:128.0) Gecko/128.0 Firefox/128.0',
  'Samsung Internet': 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36',
  'Google-App iOS': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) GSA/326.0.649343683 Mobile/15E148 Safari/604.1',
  'Desktop': UA.desktop,
};

for (const [name, ua] of Object.entries(INAPP)) {
  test(`isInAppBrowser: ${name} → true`, () => assert.equal(isInAppBrowser(ua), true));
}
for (const [name, ua] of Object.entries(BROWSER)) {
  test(`isInAppBrowser: ${name} → false`, () => assert.equal(isInAppBrowser(ua), false));
}
test('isInAppBrowser: leer/fehlend → false', () => {
  assert.equal(isInAppBrowser(''), false);
  assert.equal(isInAppBrowser(undefined), false);
});
