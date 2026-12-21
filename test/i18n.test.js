'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const I = require('../i18n.js');
const C = require('../core.js');

const langs = Object.keys(I.LANGS);
const en = I.STRINGS.en;
const holes = (v) => (typeof v === 'object' ? Object.values(v).join(' ') : v).match(/\{\w+\}/g) || [];

test('every language has every string, with the same placeholders', () => {
  for (const lang of langs) {
    const table = I.STRINGS[lang];
    assert.deepEqual(Object.keys(table).sort(), Object.keys(en).sort(), lang);
    for (const key of Object.keys(en)) {
      assert.equal(typeof table[key], typeof en[key], `${lang}.${key}`);
      const want = new Set(holes(en[key]).filter((h) => h !== '{n}'));
      const got = new Set(holes(table[key]).filter((h) => h !== '{n}'));
      assert.deepEqual([...got].sort(), [...want].sort(), `${lang}.${key}`);
      if (typeof en[key] === 'object') assert.ok(table[key].other, `${lang}.${key} needs an "other" form`);
    }
  }
});

test('Arabic plurals cover every form the language uses', () => {
  for (const [key, v] of Object.entries(I.STRINGS.ar)) {
    if (typeof v !== 'object') continue;
    for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) assert.ok(v[form], `ar.${key}.${form}`);
  }
});

test('plural forms follow each language', () => {
  assert.equal(I.t('en', 'monthsN', { n: 1 }), '1 month');
  assert.equal(I.t('en', 'fillsN', { n: 12 }), '12 fill-ups');
  assert.equal(I.t('fr', 'fillsN', { n: 2 }), '2 pleins');
  assert.equal(I.t('fr', 'dateLeft', { n: 1, date: '3 janv.' }), 'avant le 3 janv., dans 1 jour');
  assert.equal(I.t('ar', 'monthsN', { n: 2 }), 'شهرين');
  assert.equal(I.t('ar', 'monthsN', { n: 6 }), '6 أشهر');
  assert.equal(I.t('ar', 'monthsN', { n: 12 }), '12 شهرًا');
  assert.equal(I.t('ar', 'fillsN', { n: 100 }), '100 تعبئة');
  assert.equal(I.t('ar', 'everyX', { x: I.t('ar', 'monthsN', { n: 1 }) }), 'كل شهر');
});

test('missing keys fall back to English, then to the key itself', () => {
  assert.equal(I.t('xx', 'addFill'), 'Add fill-up');
  assert.equal(I.t('fr', 'no_such_key'), 'no_such_key');
  assert.equal(I.t('en', 'pricePer', { unit: 'L' }), 'Price per L');
});

test('every string the page asks for exists', () => {
  const root = path.join(__dirname, '..');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = new Set();
  for (const m of app.matchAll(/\bt\('([a-zA-Z_]+)'(?!\s*\+)/g)) used.add(m[1]);
  for (const m of app.matchAll(/\?\s*'([a-zA-Z]+)'\s*:\s*'([a-zA-Z]+)'\s*,\s*\{/g)) { used.add(m[1]); used.add(m[2]); }
  for (const m of html.matchAll(/data-i18n(?:-title|-aria)?="(\w+)"/g)) used.add(m[1]);
  C.CATEGORIES.forEach((k) => used.add('cat_' + k));
  C.COLOURS.forEach((k) => used.add('colour_' + k));
  C.FUELS.forEach((k) => used.add('fuel_' + k));
  C.PRESETS.forEach((p) => used.add('job_' + p.key));
  C.DIST_UNITS.concat(C.VOL_UNITS).forEach((k) => { used.add('unit_' + k); used.add('unitName_' + k); });
  ['l100', 'kml', 'mpgUS', 'mpgUK'].forEach((k) => { used.add('econ_' + k); used.add('econName_' + k); });
  ['overdue', 'soon', 'ok', 'unset'].forEach((k) => used.add('status_' + k));
  ['all', 'fuel', 'costs', 'readings'].forEach((k) => used.add('filter_' + k));
  ['moreFuel', 'lessFuel', 'odoLow', 'odoHigh'].forEach((k) => used.add(k));
  const missing = [...used].filter((k) => !(k in en));
  assert.deepEqual(missing, []);
  const unused = Object.keys(en).filter((k) => !used.has(k));
  assert.deepEqual(unused, [], 'strings nobody uses');
});
