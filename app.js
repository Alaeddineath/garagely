/* Garagely app: renders the overview, log, reminders, stats and trip pages, and keeps everything in localStorage. */
(function () {
  'use strict';

  var C = window.GaragelyCore;
  var I = window.GaragelyI18n;
  var KEY = 'garagely.data', PKEY = 'garagely.prefs';
  var ECON_KEY = { 'L/100km': 'l100', 'km/L': 'kml', mpgUS: 'mpgUS', mpgUK: 'mpgUK' };
  var ICONS = {
    fuel: '<path d="M5 20V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M4 20h12M7 8h6M15 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    cost: '<path d="M4 7h16v11H4zM4 10h16M8 15h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    reading: '<path d="M4 16a8 8 0 1 1 16 0M12 16l4-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16" r="1.6" fill="currentColor"/>',
    wrench: '<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
  };

  /* ---------- state ---------- */

  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v || fallback; } catch (e) { return fallback; }
  }

  var data = readJSON(KEY, null);
  if (!C.validState(data)) data = C.emptyState();
  data = Object.assign(C.normalise(data), { settings: data.settings });
  var prefs = readJSON(PKEY, {});
  var lang = prefs.lang || pickLang();
  if (!data.settings) data.settings = C.guessSettings(navigator.languages || [navigator.language]);
  var vehicleId = prefs.vehicleId;
  var logFilter = 'all', statsYear = null;
  var trip = { km: '', roundTrip: false, econ: '', price: '', people: 1 };
  var undoFn = null, toastTimer = null, lastFocus = null;

  function pickLang() {
    var langs = (navigator.languages || [navigator.language || 'en']).map(function (l) { return String(l).slice(0, 2); });
    for (var i = 0; i < langs.length; i++) if (I.LANGS[langs[i]]) return langs[i];
    return 'en';
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { toast(t('storageFull')); }
  }
  function savePrefs() {
    prefs.lang = lang; prefs.vehicleId = vehicleId;
    try { localStorage.setItem(PKEY, JSON.stringify(prefs)); } catch (e) {}
  }
  function snapshot() { return JSON.stringify(data); }
  function restore(snap) { data = JSON.parse(snap); save(); render(); }

  function vehicle() {
    var v = C.findVehicle(data, vehicleId);
    if (!v && data.vehicles.length) { v = data.vehicles[0]; vehicleId = v.id; savePrefs(); }
    return v;
  }

  /* ---------- helpers ---------- */

  function t(key, params) { return I.t(lang, key, params); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) { return '<svg class="' + (cls || 'ic') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'; }
  function today() { return C.iso(new Date()); }
  function locale() { return I.LANGS[lang].locale; }
  function rtl() { return I.LANGS[lang].dir === 'rtl'; }
  function U() { return data.settings; }

  function num(n, digits, min) {
    return new Intl.NumberFormat(locale(), { maximumFractionDigits: digits || 0, minimumFractionDigits: min || 0 }).format(n);
  }
  function money(n, digits) {
    var cur = U().currency;
    var d = digits != null ? digits : (cur === 'DZD' || cur === 'EGP' ? 0 : 2);
    try {
      return new Intl.NumberFormat(locale(), { style: 'currency', currency: cur, maximumFractionDigits: d, minimumFractionDigits: Math.min(d, cur === 'DZD' ? 0 : 2) }).format(n);
    } catch (e) { return num(n, d) + ' ' + cur; }
  }
  function smallMoney(n) { return money(n, n < 1 ? 3 : 2); }
  function distU() { return t('unit_' + U().dist); }
  function volU() { return t('unit_' + U().vol); }
  function dist(km, digits) { return num(C.fromKm(km, U().dist), digits || 0) + ' ' + distU(); }
  function vol(l) { return num(C.fromLitres(l, U().vol), 1) + ' ' + volU(); }
  function econValue(lPer100) { return C.economy(lPer100, 100, U().econ); }
  function econ(lPer100) { return lPer100 == null ? '—' : num(econValue(lPer100), 1, 1) + ' ' + t('econ_' + ECON_KEY[U().econ]); }
  function pricePer(pl) { return smallMoney(C.pricePerUnit(pl, U().vol)) + '/' + volU(); }
  function date(s, opts) {
    var d = C.parseDay(s);
    return d ? new Intl.DateTimeFormat(locale(), opts || { day: 'numeric', month: 'short', year: 'numeric' }).format(d) : '';
  }
  function shortDate(s) {
    var opts = { weekday: 'short', day: 'numeric', month: 'short' };
    if (s.slice(0, 4) !== today().slice(0, 4)) opts.year = 'numeric';
    return date(s, opts);
  }
  function monthName(key, long) {
    return date(key + '-01', long ? { month: 'long', year: 'numeric' } : { month: 'short' });
  }
  function catName(c) { return t(c === 'fuel' ? 'fuel' : 'cat_' + c); }
  function remTitle(r) { return r.kind && r.kind !== 'custom' ? t('job_' + r.kind) : (r.title || t('reminder')); }
  function vehicleTitle(v) { return v.name || [v.make, v.model].filter(Boolean).join(' ') || t('myCar'); }

  /* ---------- toast ---------- */

  function toast(msg, undo) {
    var el = $('#toast');
    $('#toast-msg').textContent = msg;
    undoFn = undo || null;
    $('#toast-undo').hidden = !undo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; undoFn = null; }, undo ? 7000 : 3500);
  }

  /* ---------- dialog ---------- */

  function openDialog(title, body, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    var d = $('#dialog');
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = body;
    d.className = 'dialog' + (opts.wide ? ' wide' : '');
    $('#backdrop').hidden = false;
    d.hidden = false;
    document.body.classList.add('modal-open');
    var first = $('[autofocus]', d) || $('input, select, textarea, button:not(.dialog-x)', $('#dialog-body'));
    if (first) first.focus();
    return d;
  }
  function closeDialog() {
    $('#dialog').hidden = true;
    $('#backdrop').hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }
  function dialogOpen() { return !$('#dialog').hidden; }

  function field(id, label, input, hint) {
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' + input + (hint ? '<p class="hint" id="' + id + '-hint">' + hint + '</p>' : '') + '</div>';
  }
  function numInput(id, value, attrs) {
    return '<input id="' + id + '" name="' + id + '" inputmode="decimal" autocomplete="off" value="' + esc(value == null ? '' : value) + '"' + (attrs || '') + '>';
  }
  function dateInput(id, value) { return '<input type="date" id="' + id + '" name="' + id + '" value="' + esc(value) + '" required>'; }
  function select(id, options, value) {
    return '<select id="' + id + '" name="' + id + '">' + options.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }
  function check(id, label, on, hint) {
    return '<label class="check"><input type="checkbox" id="' + id + '" name="' + id + '"' + (on ? ' checked' : '') + '><span>' + esc(label) + (hint ? '<small>' + esc(hint) + '</small>' : '') + '</span></label>';
  }
  function actions(saveLabel, del) {
    return '<div class="dialog-actions">' + (del ? '<button type="button" class="btn danger-text" data-act="delete">' + esc(del) + '</button>' : '') +
      '<span class="spacer"></span><button type="button" class="btn ghost" data-act="cancel">' + esc(t('cancel')) + '</button>' +
      '<button type="submit" class="btn primary">' + esc(saveLabel || t('save')) + '</button></div>';
  }
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function nval(id) { return C.num(val(id)); }
  function fround(v, d) { if (v == null) return ''; var f = Math.pow(10, d); return String(Math.round(v * f) / f); }
  function bindForm(onSubmit, onDelete) {
    var form = $('#dialog-body form');
    form.addEventListener('submit', function (e) { e.preventDefault(); onSubmit(form); });
    var c = $('[data-act="cancel"]', form); if (c) c.addEventListener('click', closeDialog);
    var d = $('[data-act="delete"]', form); if (d && onDelete) d.addEventListener('click', onDelete);
    return form;
  }
  function showError(id, msg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.setAttribute('aria-invalid', 'true');
    var p = document.getElementById(id + '-err');
    if (!p) { p = document.createElement('p'); p.className = 'error'; p.id = id + '-err'; el.parentNode.appendChild(p); }
    p.textContent = msg;
    el.setAttribute('aria-describedby', p.id);
    el.focus();
  }

  /* ---------- vehicle form ---------- */

  function vehicleForm(v) {
    var isNew = !v;
    v = v || { fuel: 'petrol', colour: C.COLOURS[data.vehicles.length % C.COLOURS.length], startDate: today() };
    var body = '<form novalidate>' +
      field('v-name', t('carName'), '<input id="v-name" autocomplete="off" placeholder="' + esc(t('carNamePh')) + '" value="' + esc(v.name || '') + '" autofocus>') +
      '<div class="row3">' +
      field('v-make', t('make'), '<input id="v-make" autocomplete="off" value="' + esc(v.make || '') + '">') +
      field('v-model', t('model'), '<input id="v-model" autocomplete="off" value="' + esc(v.model || '') + '">') +
      field('v-year', t('year'), numInput('v-year', v.year, ' inputmode="numeric" maxlength="4"')) + '</div>' +
      '<div class="row2">' +
      field('v-plate', t('plate'), '<input id="v-plate" autocomplete="off" dir="ltr" value="' + esc(v.plate || '') + '">') +
      field('v-fuel', t('fuelType'), select('v-fuel', C.FUELS.map(function (f) { return [f, t('fuel_' + f)]; }), v.fuel)) + '</div>' +
      '<div class="row2">' +
      field('v-tank', t('tankSize') + ' (' + volU() + ')', numInput('v-tank', v.tank ? fround(C.fromLitres(v.tank, U().vol), 1) : '')) +
      field('v-start', t('startOdo') + ' (' + distU() + ')', numInput('v-start', v.startOdo != null ? fround(C.fromKm(v.startOdo, U().dist), 0) : '', ' inputmode="numeric"'), isNew ? esc(t('startOdoHint')) : '') + '</div>' +
      '<fieldset class="swatches"><legend>' + esc(t('colour')) + '</legend>' + C.COLOURS.map(function (c) {
        return '<label class="swatch c-' + c + '"><input type="radio" name="v-colour" value="' + c + '"' + (v.colour === c ? ' checked' : '') + '><span class="sr">' + esc(t('colour_' + c)) + '</span></label>';
      }).join('') + '</fieldset>' +
      actions(isNew ? t('addCar') : t('save'), isNew ? null : t('deleteCar')) + '</form>';
    openDialog(isNew ? t('addCar') : t('editCar'), body);
    bindForm(function () {
      var name = val('v-name').trim(), make = val('v-make').trim(), model = val('v-model').trim();
      if (!name && !make && !model) return showError('v-name', t('nameNeeded'));
      var start = nval('v-start');
      var snap = snapshot();
      var rec = isNew ? { id: C.uid(), startDate: today() } : v;
      rec.name = name; rec.make = make; rec.model = model;
      rec.year = nval('v-year') || null; rec.plate = val('v-plate').trim(); rec.fuel = val('v-fuel');
      var tank = nval('v-tank'); rec.tank = tank > 0 ? C.toLitres(tank, U().vol) : null;
      rec.startOdo = start != null && start >= 0 ? Math.round(C.toKm(start, U().dist)) : null;
      var picked = $('input[name="v-colour"]:checked'); rec.colour = picked ? picked.value : 'blue';
      if (isNew) { data.vehicles.push(rec); vehicleId = rec.id; savePrefs(); }
      save(); closeDialog();
      if (isNew && location.hash && location.hash !== '#/') location.hash = '#/';
      render();
      toast(isNew ? t('carAdded', { name: vehicleTitle(rec) }) : t('saved'), isNew ? null : function () { restore(snap); });
    }, function () {
      if (!confirm(t('deleteCarConfirm', { name: vehicleTitle(v) }))) return;
      var snap = snapshot();
      C.removeVehicle(data, v.id);
      vehicleId = data.vehicles.length ? data.vehicles[0].id : null;
      save(); savePrefs(); closeDialog(); render();
      toast(t('carDeleted', { name: vehicleTitle(v) }), function () { restore(snap); vehicleId = v.id; savePrefs(); render(); });
    });
  }

  /* ---------- fill-up form ---------- */

  function fillForm(f) {
    var v = vehicle(); if (!v) return vehicleForm();
    var isNew = !f;
    var last = C.lastPrice(data, v.id);
    f = f || { date: today(), full: true, price: last };
    var u = U();
    var vu = volU(), du = distU();
    var body = '<form novalidate>' +
      '<div class="row2">' + field('f-date', t('date'), dateInput('f-date', f.date)) +
      field('f-odo', t('odometer') + ' (' + du + ')', numInput('f-odo', f.odo != null ? fround(C.fromKm(f.odo, u.dist), 0) : '', ' inputmode="numeric" autofocus'), '') + '</div>' +
      '<div class="row3">' +
      field('f-vol', t('volume') + ' (' + vu + ')', numInput('f-vol', f.volume ? fround(C.fromLitres(f.volume, u.vol), 2) : '')) +
      field('f-price', t('pricePer', { unit: vu }), numInput('f-price', f.price ? fround(C.pricePerUnit(f.price, u.vol), 3) : '')) +
      field('f-total', t('total') + ' (' + esc(u.currency) + ')', numInput('f-total', f.total ? fround(f.total, 2) : '')) + '</div>' +
      '<p class="hint" id="f-calc" aria-live="polite"></p>' +
      check('f-full', t('fullTank'), f.full, t('fullTankHint')) +
      check('f-missed', t('missedFill'), f.missed, t('missedFillHint')) +
      '<div class="row2">' + field('f-station', t('station'), '<input id="f-station" autocomplete="off" value="' + esc(f.station || '') + '">') +
      field('f-note', t('note'), '<input id="f-note" autocomplete="off" value="' + esc(f.note || '') + '">') + '</div>' +
      actions(isNew ? t('addFill') : t('save'), isNew ? null : t('delete')) + '</form>';
    openDialog(isNew ? t('addFill') : t('editFill'), body);
    // Whichever of volume, price and total was typed least recently is worked out from the other two.
    var order = f.volume ? ['f-vol', 'f-price'] : (f.price ? ['f-price'] : []);
    ['f-vol', 'f-price', 'f-total'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () {
        order = [id].concat(order.filter(function (x) { return x !== id; }));
        calc();
      });
    });
    function calc() {
      if (order.length >= 2) {
        var a = order[0], b = order[1];
        var target = ['f-vol', 'f-price', 'f-total'].filter(function (x) { return x !== a && x !== b; })[0];
        var vv = nval('f-vol'), p = nval('f-price'), tt = nval('f-total');
        if (target === 'f-total' && vv > 0 && p > 0) $('#f-total').value = fround(vv * p, 2);
        else if (target === 'f-price' && vv > 0 && tt > 0) $('#f-price').value = fround(tt / vv, 3);
        else if (target === 'f-vol' && p > 0 && tt > 0) $('#f-vol').value = fround(tt / p, 2);
      }
      var vol2 = nval('f-vol');
      $('#f-calc').textContent = v.tank && vol2 > 0 ? t('tankShare', { n: Math.round(C.toLitres(vol2, u.vol) / v.tank * 100) }) : '';
    }
    calc();
    $('#f-odo').addEventListener('change', odoCheck);
    $('#f-date').addEventListener('change', odoCheck);
    function odoCheck() {
      var o = nval('f-odo'), hint = $('#f-odo-hint');
      if (!hint) return;
      var p = o != null ? C.odoProblem(data, v.id, val('f-date'), C.toKm(o, u.dist), f.id) : null;
      hint.textContent = p ? t(p.kind === 'low' ? 'odoLow' : 'odoHigh', { odo: dist(p.other.odo), date: shortDate(p.other.date) }) : '';
      hint.classList.toggle('warn', !!p);
    }
    odoCheck();
    bindForm(function () {
      var d = val('f-date'), o = nval('f-odo');
      if (!C.parseDay(d)) return showError('f-date', t('dateNeeded'));
      if (o == null || o < 0) return showError('f-odo', t('odoNeeded'));
      var m = C.completeFill({ volume: nval('f-vol'), price: nval('f-price'), total: nval('f-total') });
      if (!m.volume) return showError('f-vol', t('volumeNeeded'));
      var snap = snapshot();
      var rec = isNew ? { id: C.uid(), vehicleId: v.id } : f;
      rec.date = d; rec.odo = Math.round(C.toKm(o, u.dist));
      rec.volume = C.toLitres(m.volume, u.vol);
      rec.price = m.price ? C.pricePerLitre(m.price, u.vol) : null;
      rec.total = m.total || 0;
      rec.full = $('#f-full').checked; rec.missed = $('#f-missed').checked;
      rec.station = val('f-station').trim(); rec.note = val('f-note').trim();
      if (isNew) data.fills.push(rec);
      save(); closeDialog(); render();
      var seg = C.segments(data.fills.filter(function (x) { return x.vehicleId === v.id; })).filter(function (s) { return s.id === rec.id; })[0];
      var msg = seg ? t('thisTank', { econ: econ(seg.lPer100) }) : (rec.full ? t('fillSaved') : t('partialSaved'));
      toast(msg, function () { restore(snap); });
    }, function () {
      var snap = snapshot();
      data.fills = data.fills.filter(function (x) { return x.id !== f.id; });
      save(); closeDialog(); render();
      toast(t('deleted'), function () { restore(snap); });
    });
  }

  /* ---------- expense form ---------- */

  function costForm(c, preset) {
    var v = vehicle(); if (!v) return vehicleForm();
    var isNew = !c;
    c = c || Object.assign({ date: today(), category: 'service' }, preset || {});
    var u = U();
    var body = '<form novalidate>' +
      '<div class="row2">' + field('c-cat', t('category'), select('c-cat', C.CATEGORIES.map(function (k) { return [k, t('cat_' + k)]; }), c.category)) +
      field('c-amount', t('amount') + ' (' + esc(u.currency) + ')', numInput('c-amount', c.amount ? fround(c.amount, 2) : '', ' autofocus')) + '</div>' +
      field('c-title', t('what'), '<input id="c-title" autocomplete="off" placeholder="' + esc(t('whatPh')) + '" value="' + esc(c.title || '') + '">') +
      '<div class="row2">' + field('c-date', t('date'), dateInput('c-date', c.date)) +
      field('c-odo', t('odometer') + ' (' + distU() + ')', numInput('c-odo', c.odo != null ? fround(C.fromKm(c.odo, u.dist), 0) : '', ' inputmode="numeric"'), esc(t('optional'))) + '</div>' +
      field('c-note', t('note'), '<input id="c-note" autocomplete="off" value="' + esc(c.note || '') + '">') +
      actions(isNew ? t('addCost') : t('save'), isNew ? null : t('delete')) + '</form>';
    openDialog(isNew ? t('addCost') : t('editCost'), body);
    bindForm(function () {
      var a = nval('c-amount'), d = val('c-date'), o = nval('c-odo');
      if (!(a > 0)) return showError('c-amount', t('amountNeeded'));
      if (!C.parseDay(d)) return showError('c-date', t('dateNeeded'));
      var snap = snapshot();
      var rec = isNew ? { id: C.uid(), vehicleId: v.id } : c;
      rec.category = val('c-cat'); rec.amount = a; rec.title = val('c-title').trim();
      rec.date = d; rec.odo = o != null && o >= 0 ? Math.round(C.toKm(o, u.dist)) : null; rec.note = val('c-note').trim();
      if (isNew) data.costs.push(rec);
      save(); closeDialog(); render();
      toast(isNew ? t('costSaved', { amount: money(a) }) : t('saved'), function () { restore(snap); });
    }, function () {
      var snap = snapshot();
      data.costs = data.costs.filter(function (x) { return x.id !== c.id; });
      save(); closeDialog(); render();
      toast(t('deleted'), function () { restore(snap); });
    });
  }

  /* ---------- odometer form ---------- */

  function readingForm(r) {
    var v = vehicle(); if (!v) return vehicleForm();
    var isNew = !r;
    var latest = C.latestReading(C.odoPoints(data, v.id));
    r = r || { date: today() };
    var u = U();
    var body = '<form novalidate>' +
      field('r-odo', t('odometer') + ' (' + distU() + ')', numInput('r-odo', r.odo != null ? fround(C.fromKm(r.odo, u.dist), 0) : '', ' inputmode="numeric" autofocus'),
        latest ? esc(t('lastReading', { odo: dist(latest.odo), date: shortDate(latest.date) })) : '') +
      field('r-date', t('date'), dateInput('r-date', r.date)) +
      '<p class="hint">' + esc(t('readingWhy')) + '</p>' +
      actions(isNew ? t('saveReading') : t('save'), isNew ? null : t('delete')) + '</form>';
    openDialog(isNew ? t('updateOdo') : t('editReading'), body);
    bindForm(function () {
      var o = nval('r-odo'), d = val('r-date');
      if (o == null || o < 0) return showError('r-odo', t('odoNeeded'));
      if (!C.parseDay(d)) return showError('r-date', t('dateNeeded'));
      var km = Math.round(C.toKm(o, u.dist));
      var p = C.odoProblem(data, v.id, d, km, r.id);
      if (p) return showError('r-odo', t(p.kind === 'low' ? 'odoLow' : 'odoHigh', { odo: dist(p.other.odo), date: shortDate(p.other.date) }));
      var snap = snapshot();
      var rec = isNew ? { id: C.uid(), vehicleId: v.id } : r;
      rec.odo = km; rec.date = d;
      if (isNew) data.readings.push(rec);
      save(); closeDialog(); render();
      toast(t('odoSaved', { odo: dist(km) }), function () { restore(snap); });
    }, function () {
      var snap = snapshot();
      data.readings = data.readings.filter(function (x) { return x.id !== r.id; });
      save(); closeDialog(); render();
      toast(t('deleted'), function () { restore(snap); });
    });
  }

  /* ---------- reminder forms ---------- */

  function reminderForm(rem) {
    var v = vehicle(); if (!v) return vehicleForm();
    var isNew = !rem;
    var u = U();
    rem = rem || { kind: 'oil', everyKm: 10000, everyMonths: 12 };
    var kinds = C.PRESETS.map(function (p) { return [p.key, t('job_' + p.key)]; }).concat([['custom', t('job_custom')]]);
    var body = '<form novalidate>' +
      field('m-kind', t('job'), select('m-kind', kinds, rem.kind || 'custom')) +
      '<div id="m-title-wrap"' + (rem.kind && rem.kind !== 'custom' ? ' hidden' : '') + '>' + field('m-title', t('jobName'), '<input id="m-title" autocomplete="off" placeholder="' + esc(t('jobNamePh')) + '" value="' + esc(rem.title || '') + '">') + '</div>' +
      '<p class="label-line">' + esc(t('every')) + '</p>' +
      '<div class="row2">' + field('m-km', distU(), numInput('m-km', rem.everyKm ? fround(C.fromKm(rem.everyKm, u.dist), 0) : '', ' inputmode="numeric"')) +
      field('m-months', t('months'), numInput('m-months', rem.everyMonths || '', ' inputmode="numeric"')) + '</div>' +
      '<p class="hint">' + esc(t('everyHint')) + '</p>' +
      '<p class="label-line">' + esc(t('lastDone')) + '</p>' +
      '<div class="row2">' + field('m-last-date', t('date'), '<input type="date" id="m-last-date" value="' + esc(rem.lastDate || '') + '">') +
      field('m-last-odo', t('odometer') + ' (' + distU() + ')', numInput('m-last-odo', rem.lastOdo != null ? fround(C.fromKm(rem.lastOdo, u.dist), 0) : '', ' inputmode="numeric"')) + '</div>' +
      '<p class="hint">' + esc(t('lastDoneHint')) + '</p>' +
      actions(isNew ? t('addReminder') : t('save'), isNew ? null : t('delete')) + '</form>';
    openDialog(isNew ? t('addReminder') : t('editReminder'), body);
    $('#m-kind').addEventListener('change', function () {
      var k = val('m-kind');
      $('#m-title-wrap').hidden = k !== 'custom';
      var p = C.PRESETS.filter(function (x) { return x.key === k; })[0];
      if (p) {
        $('#m-km').value = p.km ? fround(C.fromKm(p.km, u.dist), 0) : '';
        $('#m-months').value = p.months || '';
      }
    });
    bindForm(function () {
      var kind = val('m-kind'), km = nval('m-km'), months = nval('m-months');
      if (kind === 'custom' && !val('m-title').trim()) return showError('m-title', t('jobNameNeeded'));
      if (!(km > 0) && !(months > 0)) return showError('m-km', t('intervalNeeded'));
      var ld = val('m-last-date'), lo = nval('m-last-odo');
      if (ld && !C.parseDay(ld)) return showError('m-last-date', t('dateNeeded'));
      var snap = snapshot();
      var rec = isNew ? { id: C.uid(), vehicleId: v.id } : rem;
      rec.kind = kind; rec.title = kind === 'custom' ? val('m-title').trim() : '';
      rec.everyKm = km > 0 ? Math.round(C.toKm(km, u.dist)) : null;
      rec.everyMonths = months > 0 ? Math.round(months) : null;
      rec.lastDate = ld || null; rec.lastOdo = lo != null && lo >= 0 ? Math.round(C.toKm(lo, u.dist)) : null;
      if (isNew) data.reminders.push(rec);
      save(); closeDialog(); render();
      toast(isNew ? t('reminderAdded', { job: remTitle(rec) }) : t('saved'), function () { restore(snap); });
    }, function () {
      var snap = snapshot();
      data.reminders = data.reminders.filter(function (x) { return x.id !== rem.id; });
      save(); closeDialog(); render();
      toast(t('deleted'), function () { restore(snap); });
    });
  }

  function doneForm(rem) {
    var v = vehicle();
    var latest = C.latestReading(C.odoPoints(data, v.id));
    var preset = C.PRESETS.filter(function (p) { return p.key === rem.kind; })[0];
    var u = U();
    var body = '<form novalidate>' +
      '<div class="row2">' + field('d-date', t('date'), dateInput('d-date', today())) +
      field('d-odo', t('odometer') + ' (' + distU() + ')', numInput('d-odo', latest ? fround(C.fromKm(latest.odo, u.dist), 0) : '', ' inputmode="numeric"')) + '</div>' +
      field('d-amount', t('costOptional', { currency: u.currency }), numInput('d-amount', '', ' autofocus'), esc(t('costOptionalHint'))) +
      actions(t('markDone')) + '</form>';
    openDialog(t('doneTitle', { job: remTitle(rem) }), body);
    bindForm(function () {
      var d = val('d-date'), o = nval('d-odo'), a = nval('d-amount');
      if (!C.parseDay(d)) return showError('d-date', t('dateNeeded'));
      var snap = snapshot();
      var km = o != null && o >= 0 ? Math.round(C.toKm(o, u.dist)) : null;
      C.markDone(rem, d, km);
      if (a > 0) data.costs.push({ id: C.uid(), vehicleId: v.id, date: d, odo: km, category: preset ? preset.cat : 'service', amount: a, title: remTitle(rem) });
      save(); closeDialog(); render();
      var info = C.remindersFor(data, v.id, today()).filter(function (x) { return x.rem.id === rem.id; })[0].info;
      toast(t('doneSaved', { job: remTitle(rem), next: nextText(info) }), function () { restore(snap); });
    });
  }

  function nextText(info) {
    if (info.dueOdo != null && info.dueDate) return t('nextBoth', { odo: dist(info.dueOdo), date: date(info.dueDate) });
    if (info.dueOdo != null) return t('nextAt', { odo: dist(info.dueOdo) });
    if (info.dueDate) return t('nextOn', { date: date(info.dueDate) });
    return '';
  }

  /* ---------- add menu ---------- */

  function addMenu() {
    if (!vehicle()) return vehicleForm();
    var body = '<div class="menu">' +
      '<button type="button" class="menu-item" data-add="fill">' + icon('fuel') + '<span><strong>' + esc(t('addFill')) + '</strong><small>' + esc(t('addFillHint')) + '</small></span><kbd>F</kbd></button>' +
      '<button type="button" class="menu-item" data-add="cost">' + icon('cost') + '<span><strong>' + esc(t('addCost')) + '</strong><small>' + esc(t('addCostHint')) + '</small></span><kbd>E</kbd></button>' +
      '<button type="button" class="menu-item" data-add="reading">' + icon('reading') + '<span><strong>' + esc(t('updateOdo')) + '</strong><small>' + esc(t('updateOdoHint')) + '</small></span><kbd>O</kbd></button>' +
      '<button type="button" class="menu-item" data-add="reminder">' + icon('wrench') + '<span><strong>' + esc(t('addReminder')) + '</strong><small>' + esc(t('addReminderHint')) + '</small></span></button>' +
      '</div>';
    openDialog(t('add'), body);
    $$('[data-add]', $('#dialog-body')).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-add');
        closeDialog();
        ({ fill: fillForm, cost: costForm, reading: readingForm, reminder: reminderForm })[k]();
      });
    });
  }

  /* ---------- charts ---------- */

  // A line chart as SVG. Time runs right to left in Arabic.
  function lineChart(points, opts) {
    var W = 640, H = opts.h || 200, P = { l: 46, r: 14, t: 14, b: 28 };
    if (rtl()) { P.l = 14; P.r = 46; }
    var ys = points.map(function (p) { return p.y; });
    if (opts.ref != null) ys.push(opts.ref);
    var lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    var pad = (hi - lo) * 0.15 || hi * 0.1 || 1; lo -= pad; hi += pad;
    if (lo < 0 && Math.min.apply(null, ys) >= 0) lo = 0;
    var n = points.length;
    function x(i) { var v = P.l + (n === 1 ? (W - P.l - P.r) / 2 : i * (W - P.l - P.r) / (n - 1)); return rtl() ? W - v : v; }
    function y(v) { return P.t + (hi - v) * (H - P.t - P.b) / (hi - lo); }
    var ticks = [lo + (hi - lo) * 0.1, (lo + hi) / 2, hi - (hi - lo) * 0.1];
    var tx = rtl() ? W - 6 : 6, anchor = rtl() ? 'end' : 'start';
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opts.label) + '">';
    ticks.forEach(function (v) {
      s += '<line class="grid" x1="' + (rtl() ? P.r : P.l) + '" x2="' + (rtl() ? W - P.l : W - P.r) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/>';
      s += '<text class="axis" x="' + tx + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(opts.fmt(v)) + '</text>';
    });
    if (opts.ref != null) s += '<line class="ref" x1="' + (rtl() ? P.r : P.l) + '" x2="' + (rtl() ? W - P.l : W - P.r) + '" y1="' + y(opts.ref).toFixed(1) + '" y2="' + y(opts.ref).toFixed(1) + '"/>';
    var path = points.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.y).toFixed(1); }).join(' ');
    if (n > 1) s += '<path class="area" d="' + path + ' L' + x(n - 1).toFixed(1) + ' ' + (H - P.b) + ' L' + x(0).toFixed(1) + ' ' + (H - P.b) + ' Z"/>';
    s += '<path class="line" d="' + path + '"/>';
    points.forEach(function (p, i) {
      s += '<circle class="dot' + (p.cls ? ' ' + p.cls : '') + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.y).toFixed(1) + '" r="3.6"><title>' + esc(p.title) + '</title></circle>';
    });
    var every = Math.max(1, Math.ceil(n / 6));
    points.forEach(function (p, i) {
      if (i % every && i !== n - 1) return;
      s += '<text class="axis" x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(p.label) + '</text>';
    });
    return s + '</svg>';
  }

  function barChart(months, label) {
    var W = 640, H = 210, P = { l: 12, r: 12, t: 12, b: 28 };
    var max = Math.max.apply(null, months.map(function (m) { return m.fuel + m.other; }).concat([1]));
    var n = months.length, gap = 8, bw = (W - P.l - P.r - gap * (n - 1)) / n;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(label) + '">';
    months.forEach(function (m, i) {
      var x = P.l + i * (bw + gap); if (rtl()) x = W - x - bw;
      var hf = m.fuel / max * (H - P.t - P.b), ho = m.other / max * (H - P.t - P.b);
      var base = H - P.b;
      var title = monthName(m.month, true) + ': ' + money(m.fuel + m.other) + ' (' + t('fuel') + ' ' + money(m.fuel) + ', ' + t('otherCosts') + ' ' + money(m.other) + ')';
      s += '<g><title>' + esc(title) + '</title>';
      s += '<rect class="bar-bg" x="' + x.toFixed(1) + '" y="' + P.t + '" width="' + bw.toFixed(1) + '" height="' + (H - P.t - P.b) + '" rx="5"/>';
      if (hf > 0) s += '<rect class="bar-fuel" x="' + x.toFixed(1) + '" y="' + (base - hf).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hf.toFixed(1) + '" rx="4"/>';
      if (ho > 0) s += '<rect class="bar-other" x="' + x.toFixed(1) + '" y="' + (base - hf - ho).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + ho.toFixed(1) + '" rx="4"/>';
      s += '</g><text class="axis" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(monthName(m.month)) + '</text>';
    });
    return s + '</svg>';
  }

  function econChart(summary, n) {
    var segs = summary.segments.slice(-(n || 20));
    var pts = segs.map(function (sg) {
      var better = C.lowerIsBetter(U().econ) ? 1 : -1;
      var diff = (sg.lPer100 - summary.avg) / summary.avg * better;
      return { y: econValue(sg.lPer100), label: date(sg.date, { day: 'numeric', month: 'short' }), title: shortDate(sg.date) + ': ' + econ(sg.lPer100) + ' · ' + dist(sg.km), cls: diff > 0.08 ? 'bad' : diff < -0.08 ? 'good' : '' };
    });
    return lineChart(pts, { label: t('economyChart'), ref: econValue(summary.avg), fmt: function (v) { return num(v, 1); } });
  }

  /* ---------- views ---------- */

  function emptyView() {
    return '<div class="empty">' +
      '<svg class="empty-art" viewBox="0 0 240 140" aria-hidden="true"><path d="M30 96c0-8 5-14 13-16l24-6 22-24c5-5 11-8 18-8h40c8 0 15 3 20 9l18 21 26 6c8 2 13 9 13 17v9a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/><path d="M96 54l-14 20h50V52h-22c-5 0-10 1-14 2zM142 52v22h44l-14-16c-3-4-8-6-13-6z" fill="var(--surface)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/><circle cx="74" cy="112" r="17" fill="var(--surface)" stroke="var(--text)" stroke-width="5"/><circle cx="176" cy="112" r="17" fill="var(--surface)" stroke="var(--text)" stroke-width="5"/><circle cx="74" cy="112" r="5" fill="var(--text)"/><circle cx="176" cy="112" r="5" fill="var(--text)"/></svg>' +
      '<h1>' + esc(t('emptyTitle')) + '</h1><p>' + esc(t('emptyHint')) + '</p>' +
      '<div class="empty-actions"><button type="button" class="btn primary" id="first-car">' + esc(t('addFirstCar')) + '</button>' +
      '<button type="button" class="btn ghost" id="sample-car">' + esc(t('trySample')) + '</button></div>' +
      '<ul class="pitch"><li>' + icon('fuel') + esc(t('pitchFuel')) + '</li><li>' + icon('wrench') + esc(t('pitchService')) + '</li><li>' + icon('cost') + esc(t('pitchCost')) + '</li></ul></div>';
  }

  function statusPill(info) {
    var key = info.status === 'ok' && info.likely ? 'soon' : info.status;
    return '<span class="pill ' + key + '">' + esc(t('status_' + key)) + '</span>';
  }

  function dueText(info) {
    if (info.status === 'unset') return t('dueUnset');
    var parts = [];
    if (info.kmLeft != null) parts.push(info.kmLeft < 0 ? t('kmOver', { d: dist(-info.kmLeft) }) : t('kmLeft', { d: dist(info.kmLeft) }));
    if (info.dueDate) {
      var dl = C.daysBetween(today(), info.dueDate);
      parts.push(dl < 0 ? t('dateOver', { date: date(info.dueDate), n: -dl }) : dl === 0 ? t('dueToday') : t('dateLeft', { date: date(info.dueDate), n: dl }));
    } else if (info.kmDate && info.kmLeft >= 0) {
      parts.push(t('aroundDate', { date: date(info.kmDate) }));
    }
    return parts.join(' · ');
  }

  function reminderCard(x, compact) {
    var r = x.rem, info = x.info;
    var pct = Math.round(Math.min(1, info.progress) * 100);
    return '<li class="rem ' + info.status + (info.likely ? ' likely' : '') + '">' +
      '<div class="rem-main"><div class="rem-head"><strong>' + esc(remTitle(r)) + '</strong>' + statusPill(info) + '</div>' +
      '<p class="rem-due">' + esc(dueText(info)) + '</p>' +
      (info.likely ? '<p class="rem-likely">' + esc(t('likelyDue')) + ' <button type="button" class="link" data-odo>' + esc(t('updateOdo')) + '</button></p>' : '') +
      (info.status !== 'unset' ? '<div class="meter" role="progressbar" aria-label="' + esc(t('used')) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' : '') +
      (!compact ? '<p class="rem-every muted small">' + esc(everyText(r)) + (r.lastDate ? ' · ' + esc(t('lastDoneOn', { date: date(r.lastDate) })) : '') + '</p>' : '') +
      '</div><div class="rem-actions">' +
      '<button type="button" class="btn small-btn" data-done="' + esc(r.id) + '">' + icon('check') + '<span>' + esc(t('done')) + '</span></button>' +
      (!compact ? '<button type="button" class="icon-btn" data-edit-rem="' + esc(r.id) + '" title="' + esc(t('edit')) + '" aria-label="' + esc(t('edit') + ': ' + remTitle(r)) + '">' + icon('edit') + '</button>' : '') +
      '</div></li>';
  }

  function everyText(r) {
    var a = [];
    if (r.everyKm) a.push(dist(r.everyKm));
    if (r.everyMonths) a.push(t('monthsN', { n: r.everyMonths }));
    return t('everyX', { x: a.join(t('or')) });
  }

  function entryRow(e, segById) {
    var it = e.item, title, sub = [], amount = '';
    if (e.kind === 'fill') {
      title = t('fuel') + (it.full ? '' : ' · ' + t('partial'));
      sub.push(vol(it.volume));
      if (it.price) sub.push(pricePer(it.price));
      var sg = segById[it.id];
      if (sg) sub.push(econ(sg.lPer100));
      if (it.station) sub.push(it.station);
      amount = money(it.total || 0);
    } else if (e.kind === 'cost') {
      title = it.title || catName(it.category);
      if (it.title) sub.push(catName(it.category));
      amount = money(it.amount);
    } else {
      title = t('odoReading');
    }
    if (e.odo != null) sub.push(dist(e.odo));
    if (it.note) sub.push(it.note);
    var ic = e.kind === 'fill' ? 'fuel' : e.kind === 'cost' ? (it.category === 'service' || it.category === 'repair' || it.category === 'tyres' ? 'wrench' : 'cost') : 'reading';
    return '<li><button type="button" class="entry ' + e.kind + '" data-entry="' + e.kind + ':' + esc(e.id) + '">' +
      '<span class="entry-ic ' + (e.kind === 'cost' ? 'cat-' + esc(it.category) : e.kind) + '">' + icon(ic) + '</span>' +
      '<span class="entry-text"><strong>' + esc(title) + '</strong><small>' + esc(shortDate(e.date)) + (sub.length ? ' · ' + esc(sub.join(' · ')) : '') + '</small></span>' +
      '<span class="entry-amount">' + esc(amount) + '</span></button></li>';
  }

  function segIndex(v) {
    var idx = {};
    C.segments(data.fills.filter(function (f) { return f.vehicleId === v.id; })).forEach(function (s) { idx[s.id] = s; });
    return idx;
  }

  function tile(label, value, sub, cls) {
    return '<div class="tile' + (cls ? ' ' + cls : '') + '"><span class="tile-label">' + esc(label) + '</span><strong class="tile-value">' + esc(value) + '</strong>' + (sub ? '<span class="tile-sub">' + sub + '</span>' : '') + '</div>';
  }

  function carBadge(v) {
    return '<span class="car-badge c-' + esc(v.colour || 'blue') + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 15.5V13l2-5a2 2 0 0 1 1.9-1.3h8.2A2 2 0 0 1 18 8l2 5v2.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM5.5 12.5h13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="16.5" r="1.8" fill="currentColor"/><circle cx="16" cy="16.5" r="1.8" fill="currentColor"/></svg></span>';
  }

  function overviewView(v) {
    var td = today();
    var fills = data.fills.filter(function (f) { return f.vehicleId === v.id; });
    var sum = C.economySummary(fills);
    var pts = C.odoPoints(data, v.id);
    var latest = C.latestReading(pts);
    var rate = C.dailyKm(pts);
    var list = C.entries(data, v.id);
    var month = C.spend(list, td.slice(0, 8) + '01', td);
    var ys = C.yearStats(data, v.id, +td.slice(0, 4), td);
    var rems = C.remindersFor(data, v.id, td);
    var urgent = rems.filter(function (x) { return x.info.status === 'overdue' || x.info.status === 'soon' || x.info.likely; });

    var h = '<section class="car-card">' + carBadge(v) +
      '<div class="car-text"><h1>' + esc(vehicleTitle(v)) + '</h1><p class="muted">' + esc([v.name ? [v.make, v.model].filter(Boolean).join(' ') : '', v.year, t('fuel_' + (v.fuel || 'petrol')), v.plate].filter(Boolean).join(' · ')) + '</p></div>' +
      '<div class="odo"><span class="tile-label">' + esc(t('odometer')) + '</span><strong>' + esc(latest ? dist(latest.odo) : '—') + '</strong>' +
      (latest ? '<small class="muted">' + esc(t('asOf', { date: shortDate(latest.date) })) + (rate ? ' · ' + esc(t('perDay', { d: dist(rate) })) : '') + '</small>' : '') +
      '<button type="button" class="btn small-btn" id="odo-btn">' + icon('reading') + '<span>' + esc(t('updateOdo')) + '</span></button></div>' +
      '<button type="button" class="icon-btn car-edit" id="edit-car" title="' + esc(t('editCar')) + '" aria-label="' + esc(t('editCar')) + '">' + icon('edit') + '</button></section>';

    var change = C.lastVsAvg(sum), changeHtml = '';
    if (change != null) {
      var worse = change > 0;
      var pctTxt = num(Math.abs(change) * 100, 0) + '%';
      changeHtml = Math.abs(change) < 0.02 ? esc(t('aboutAverage')) : '<span class="' + (worse ? 'bad' : 'good') + '">' + esc(t(worse ? 'moreFuel' : 'lessFuel', { pct: pctTxt })) + '</span>';
    }
    h += '<section class="tiles">' +
      tile(t('avgEconomy'), sum.avg ? econ(sum.avg) : '—', sum.count ? esc(t('fromTanks', { n: sum.count })) : esc(t('needTwoFull'))) +
      tile(t('lastTank'), sum.last ? econ(sum.last.lPer100) : '—', changeHtml || (sum.last ? esc(dist(sum.last.km)) : '')) +
      tile(t('costPerDist', { unit: distU() }), ys.costPerKm != null ? smallMoney(ys.costPerKm * (U().dist === 'mi' ? C.KM_PER_MI : 1)) : '—', esc(t('thisYearAll'))) +
      tile(t('spentMonth'), money(month.total), month.total ? esc(t('fuelShare', { pct: num(month.fuel / month.total * 100, 0) + '%' })) : esc(monthName(td.slice(0, 7), true))) +
      '</section>';

    h += '<div class="grid2"><section class="panel"><div class="panel-head"><h2>' + esc(t('comingUp')) + '</h2><a href="#/reminders">' + esc(t('allReminders')) + '</a></div>';
    if (!rems.length) h += '<p class="muted">' + esc(t('noReminders')) + '</p><button type="button" class="btn ghost" id="first-rem">' + icon('plus') + '<span>' + esc(t('addReminder')) + '</span></button>';
    else if (!urgent.length) h += '<p class="all-good">' + icon('check') + esc(t('allGood')) + '</p><ul class="rems">' + reminderCard(rems[0], true) + '</ul>';
    else h += '<ul class="rems">' + urgent.slice(0, 3).map(function (x) { return reminderCard(x, true); }).join('') + '</ul>';
    h += '</section>';

    h += '<section class="panel"><div class="panel-head"><h2>' + esc(t('fuelEconomy')) + '</h2>' + (sum.count ? '<span class="legend"><i class="lg-line"></i>' + esc(t('average')) + '</span>' : '') + '</div>';
    h += sum.count >= 2 ? econChart(sum, 16) + '<p class="muted small">' + esc(t('bestWorst', { best: econ(sum.best.lPer100), worst: econ(sum.worst.lPer100) })) + '</p>'
      : '<p class="muted">' + esc(t('economyHow')) + '</p>';
    h += '</section></div>';

    var recent = list.slice(0, 5), idx = segIndex(v);
    h += '<section class="panel"><div class="panel-head"><h2>' + esc(t('recent')) + '</h2>' + (list.length ? '<a href="#/log">' + esc(t('seeLog')) + '</a>' : '') + '</div>';
    h += recent.length ? '<ul class="entries">' + recent.map(function (e) { return entryRow(e, idx); }).join('') + '</ul>' :
      '<p class="muted">' + esc(t('nothingLogged')) + '</p><button type="button" class="btn primary" id="first-fill">' + icon('fuel') + '<span>' + esc(t('addFill')) + '</span></button>';
    h += '</section>';
    return h;
  }

  function logView(v) {
    var list = C.entries(data, v.id).filter(function (e) {
      return logFilter === 'all' || (logFilter === 'fuel' && e.kind === 'fill') || (logFilter === 'costs' && e.kind === 'cost') || (logFilter === 'readings' && e.kind === 'reading');
    });
    var idx = segIndex(v);
    var h = '<div class="page-head"><h1>' + esc(t('log')) + '</h1><span class="spacer"></span>' +
      '<button type="button" class="btn ghost" id="csv-btn">' + esc(t('exportCsv')) + '</button></div>' +
      '<div class="chips" role="group" aria-label="' + esc(t('show')) + '">' + ['all', 'fuel', 'costs', 'readings'].map(function (k) {
        return '<button type="button" class="chip" data-filter="' + k + '" aria-pressed="' + (logFilter === k) + '">' + esc(t('filter_' + k)) + '</button>';
      }).join('') + '</div>';
    if (!list.length) return h + '<p class="empty-line">' + esc(t('logEmpty')) + '</p>';
    var groups = [], cur = null;
    list.forEach(function (e) {
      var k = C.monthKey(e.date);
      if (!cur || cur.key !== k) { cur = { key: k, items: [], total: 0 }; groups.push(cur); }
      cur.items.push(e); cur.total += e.amount;
    });
    groups.forEach(function (g) {
      h += '<section class="month"><div class="month-head"><h2>' + esc(monthName(g.key, true)) + '</h2>' + (g.total ? '<span>' + esc(money(g.total)) + '</span>' : '') + '</div>' +
        '<ul class="entries">' + g.items.map(function (e) { return entryRow(e, idx); }).join('') + '</ul></section>';
    });
    return h;
  }

  function remindersView(v) {
    var rems = C.remindersFor(data, v.id, today());
    var h = '<div class="page-head"><h1>' + esc(t('reminders')) + '</h1><span class="spacer"></span>' +
      '<button type="button" class="btn primary" id="add-rem">' + icon('plus') + '<span>' + esc(t('addReminder')) + '</span></button></div>' +
      '<p class="muted lead">' + esc(t('remindersLead')) + '</p>';
    if (!rems.length) {
      h += '<div class="panel"><p>' + esc(t('noReminders')) + '</p><p class="muted small">' + esc(t('quickAdd')) + '</p><div class="chips">' +
        ['oil', 'insurance', 'inspectionDue', 'tyreRotation', 'timingBelt'].map(function (k) {
          return '<button type="button" class="chip" data-quick="' + k + '">' + icon('plus') + esc(t('job_' + k)) + '</button>';
        }).join('') + '</div></div>';
      return h;
    }
    return h + '<ul class="rems big">' + rems.map(function (x) { return reminderCard(x, false); }).join('') + '</ul>';
  }

  function statsView(v) {
    var td = today();
    var years = {};
    C.entries(data, v.id).forEach(function (e) { years[e.date.slice(0, 4)] = true; });
    years[td.slice(0, 4)] = true;
    var list = Object.keys(years).sort().reverse();
    if (!statsYear || list.indexOf(statsYear) < 0) statsYear = list[0];
    var y = C.yearStats(data, v.id, +statsYear, td);
    var perUnit = U().dist === 'mi' ? C.KM_PER_MI : 1;
    var h = '<div class="page-head"><h1>' + esc(t('stats')) + '</h1><span class="spacer"></span>' +
      '<label class="sr" for="year-sel">' + esc(t('year')) + '</label>' + select('year-sel', list.map(function (k) { return [k, k]; }), statsYear) + '</div>';
    h += '<section class="tiles">' +
      tile(t('spent'), money(y.spend.total), y.spend.total ? esc(t('fuelShare', { pct: num(y.spend.fuel / y.spend.total * 100, 0) + '%' })) : '') +
      tile(t('distance'), y.km ? dist(y.km) : '—', y.fills ? esc(t('fillsN', { n: y.fills })) : '') +
      tile(t('costPerDist', { unit: distU() }), y.costPerKm != null ? smallMoney(y.costPerKm * perUnit) : '—', y.fuelPerKm != null ? esc(t('fuelOnly', { v: smallMoney(y.fuelPerKm * perUnit) })) : '') +
      tile(t('avgEconomy'), econ(y.avgLper100), y.litres ? esc(vol(y.litres)) : '') +
      '</section>';
    var months = C.monthly(C.entries(data, v.id), statsYear + '-12', 12);
    h += '<section class="panel"><div class="panel-head"><h2>' + esc(t('byMonth')) + '</h2><span class="legend"><i class="lg-fuel"></i>' + esc(t('fuel')) + ' <i class="lg-other"></i>' + esc(t('otherCosts')) + '</span></div>' +
      barChart(months, t('byMonth')) + '</section>';
    var cats = Object.keys(y.spend.byCat).sort(function (a, b) { return y.spend.byCat[b] - y.spend.byCat[a]; });
    h += '<div class="grid2"><section class="panel"><h2>' + esc(t('byCategory')) + '</h2>';
    if (!cats.length) h += '<p class="muted">' + esc(t('noSpend')) + '</p>';
    else {
      var top = y.spend.byCat[cats[0]];
      h += '<ul class="hbars">' + cats.map(function (c) {
        var a = y.spend.byCat[c];
        return '<li><span class="hb-label">' + esc(catName(c)) + '</span><span class="hb-track"><span class="hb-fill cat-' + esc(c) + '" style="width:' + Math.max(2, a / top * 100).toFixed(1) + '%"></span></span><span class="hb-val">' + esc(money(a)) + '</span></li>';
      }).join('') + '</ul>';
    }
    h += '</section><section class="panel"><h2>' + esc(t('fuelPrice')) + '</h2>';
    var ph = C.priceHistory(data, v.id).filter(function (p) { return p.date.slice(0, 4) === statsYear; });
    if (ph.length >= 2) {
      h += lineChart(ph.map(function (p) {
        return { y: C.pricePerUnit(p.price, U().vol), label: date(p.date, { day: 'numeric', month: 'short' }), title: shortDate(p.date) + ': ' + pricePer(p.price) };
      }), { label: t('fuelPrice'), h: 170, fmt: function (v2) { return num(v2, v2 < 10 ? 2 : 0); } });
      h += '<p class="muted small">' + esc(t('avgPrice', { price: pricePer(y.avgPrice) })) + '</p>';
    } else h += '<p class="muted">' + esc(t('priceHow')) + '</p>';
    h += '</section></div>';
    return h;
  }

  function tripView(v) {
    var sum = C.economySummary(data.fills.filter(function (f) { return f.vehicleId === v.id; }));
    var last = C.lastPrice(data, v.id);
    if (trip.econ === '' && sum.avg) trip.econ = fround(econValue(sum.avg), 1);
    if (trip.price === '' && last) trip.price = fround(C.pricePerUnit(last, U().vol), 3);
    var h = '<div class="page-head"><h1>' + esc(t('tripTitle')) + '</h1></div><p class="muted lead">' + esc(t('tripLead')) + '</p>' +
      '<div class="grid2"><form class="panel trip-form" id="trip-form" novalidate>' +
      field('t-km', t('distance') + ' (' + distU() + ')', numInput('t-km', trip.km, ' inputmode="decimal" placeholder="430"')) +
      check('t-round', t('roundTrip'), trip.roundTrip) +
      field('t-econ', t('economy') + ' (' + t('econ_' + ECON_KEY[U().econ]) + ')', numInput('t-econ', trip.econ), sum.avg ? esc(t('yourAverage', { econ: econ(sum.avg) })) : '') +
      field('t-price', t('pricePer', { unit: volU() }) + ' (' + esc(U().currency) + ')', numInput('t-price', trip.price), last ? esc(t('lastPaid', { price: pricePer(last) })) : '') +
      field('t-people', t('people'), numInput('t-people', trip.people, ' inputmode="numeric"')) +
      '</form><section class="panel trip-result" id="trip-result" aria-live="polite"></section></div>';
    return h;
  }

  function renderTrip() {
    var v = vehicle(), out = $('#trip-result');
    if (!out) return;
    var km = C.num(trip.km), e = C.num(trip.econ), p = C.num(trip.price);
    var r = C.tripCost({ km: km != null ? C.toKm(km, U().dist) : 0, lPer100: C.toLper100(e, U().econ), pricePerLitre: p ? C.pricePerLitre(p, U().vol) : null, roundTrip: trip.roundTrip, people: C.num(trip.people) || 1, tank: v.tank });
    if (!r) { out.innerHTML = '<p class="muted">' + esc(t('tripEmpty')) + '</p>'; return; }
    out.innerHTML = '<span class="tile-label">' + esc(t('tripCost')) + '</span><strong class="big-number">' + esc(r.cost != null ? money(r.cost) : '—') + '</strong>' +
      (r.people > 1 && r.cost != null ? '<p class="per-person">' + esc(t('perPerson', { amount: money(r.perPerson), n: r.people })) + '</p>' : '') +
      '<dl class="facts"><div><dt>' + esc(t('distance')) + '</dt><dd>' + esc(dist(r.km)) + '</dd></div>' +
      '<div><dt>' + esc(t('fuelNeeded')) + '</dt><dd>' + esc(vol(r.litres)) + '</dd></div>' +
      (r.tanks != null ? '<div><dt>' + esc(t('tanks')) + '</dt><dd>' + esc(num(r.tanks, 1)) + '</dd></div>' : '') + '</dl>';
  }

  /* ---------- settings ---------- */

  function settingsDialog() {
    var u = U();
    var body = '<form novalidate class="settings">' +
      '<h3>' + esc(t('units')) + '</h3><div class="row2">' +
      field('s-dist', t('distance'), select('s-dist', C.DIST_UNITS.map(function (k) { return [k, t('unitName_' + k)]; }), u.dist)) +
      field('s-vol', t('volume'), select('s-vol', C.VOL_UNITS.map(function (k) { return [k, t('unitName_' + k)]; }), u.vol)) + '</div><div class="row2">' +
      field('s-econ', t('economy'), select('s-econ', C.ECONOMY.map(function (k) { return [k, t('econName_' + ECON_KEY[k])]; }), u.econ)) +
      field('s-cur', t('currency'), select('s-cur', C.CURRENCIES.map(function (k) { return [k, k]; }), u.currency)) + '</div>' +
      field('s-theme', t('theme'), select('s-theme', [['system', t('theme_system')], ['light', t('theme_light')], ['dark', t('theme_dark')]], prefs.theme || 'system')) +
      '<h3>' + esc(t('cars')) + '</h3><ul class="car-list">' + data.vehicles.map(function (v) {
        return '<li>' + carBadge(v) + '<span>' + esc(vehicleTitle(v)) + '</span><button type="button" class="btn ghost small-btn" data-edit-car="' + esc(v.id) + '">' + esc(t('edit')) + '</button></li>';
      }).join('') + '</ul><button type="button" class="btn ghost" id="s-add-car">' + icon('plus') + '<span>' + esc(t('addCar')) + '</span></button>' +
      '<h3>' + esc(t('backup')) + '</h3><p class="hint">' + esc(t('backupHint')) + '</p><div class="btn-row">' +
      '<button type="button" class="btn ghost" id="s-export">' + esc(t('exportData')) + '</button>' +
      '<label class="btn ghost file-btn">' + esc(t('importData')) + '<input type="file" id="s-import" accept="application/json,.json"></label>' +
      '<button type="button" class="btn danger-text" id="s-erase">' + esc(t('eraseAll')) + '</button></div>' +
      '<p class="hint">' + esc(t('privacy')) + '</p><p class="hint">' + esc(t('keys')) + '</p>' +
      '<div class="dialog-actions"><span class="spacer"></span><button type="submit" class="btn primary">' + esc(t('done')) + '</button></div></form>';
    openDialog(t('settings'), body, { wide: true });
    var form = $('#dialog-body form');
    function apply() {
      u.dist = val('s-dist'); u.vol = val('s-vol'); u.econ = val('s-econ'); u.currency = val('s-cur');
      prefs.theme = val('s-theme'); applyTheme(); savePrefs(); save();
      trip.econ = ''; trip.price = '';
      render();
    }
    ['s-dist', 's-vol', 's-econ', 's-cur', 's-theme'].forEach(function (id) { $('#' + id).addEventListener('change', apply); });
    form.addEventListener('submit', function (e) { e.preventDefault(); closeDialog(); });
    $$('[data-edit-car]', form).forEach(function (b) {
      b.addEventListener('click', function () { var v = C.findVehicle(data, b.getAttribute('data-edit-car')); closeDialog(); vehicleForm(v); });
    });
    $('#s-add-car').addEventListener('click', function () { closeDialog(); vehicleForm(); });
    $('#s-export').addEventListener('click', exportData);
    $('#s-import').addEventListener('change', function (e) { importData(e.target.files[0]); });
    $('#s-erase').addEventListener('click', function () {
      if (!confirm(t('eraseConfirm'))) return;
      var settings = data.settings;
      data = C.emptyState(); data.settings = settings; vehicleId = null;
      save(); savePrefs(); closeDialog(); if (location.hash && location.hash !== '#/') location.hash = '#/'; render(); toast(t('erased'));
    });
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function exportData() {
    download('garagely-backup-' + today() + '.json', JSON.stringify(data, null, 1), 'application/json');
  }
  function exportCsv() {
    var v = vehicle();
    var slug = vehicleTitle(v).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, '-').replace(/^-|-$/g, '') || 'car';
    download('garagely-' + slug + '-' + today() + '.csv', '\ufeff' + C.toCsv(data, v.id, { dist: U().dist, vol: U().vol, currency: U().currency }), 'text/csv');
    toast(t('csvSaved'));
  }
  function importData(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var obj;
      try { obj = JSON.parse(reader.result); } catch (e) { obj = null; }
      if (!C.validState(obj)) return toast(t('importFailed'));
      if (data.vehicles.length && !confirm(t('replaceConfirm'))) return;
      var snap = snapshot();
      var settings = obj.settings || data.settings;
      data = C.normalise(obj); data.settings = settings;
      vehicleId = data.vehicles.length ? data.vehicles[0].id : null;
      save(); savePrefs(); closeDialog(); render();
      toast(t('restoredN', { n: data.vehicles.length }), function () { restore(snap); });
    };
    reader.readAsText(file);
  }

  function applyTheme() {
    var th = prefs.theme;
    if (th === 'light' || th === 'dark') document.documentElement.dataset.theme = th;
    else delete document.documentElement.dataset.theme;
  }

  /* ---------- render ---------- */

  function route() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    return ['log', 'reminders', 'stats', 'trip'].indexOf(h) >= 0 ? h : 'overview';
  }

  function translateStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = I.LANGS[lang].dir;
    document.title = t('pageTitle');
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    var ls = $('#lang');
    ls.innerHTML = Object.keys(I.LANGS).map(function (k) { return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>'; }).join('');
  }

  function render() {
    translateStatic();
    var v = vehicle();
    var r = route();
    var view = $('#view');
    var cs = $('#car-select');
    cs.hidden = data.vehicles.length < 2;
    cs.innerHTML = data.vehicles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (v && x.id === v.id ? ' selected' : '') + '>' + esc(vehicleTitle(x)) + '</option>'; }).join('');
    $$('.tabs a').forEach(function (a) { if (a.getAttribute('data-route') === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $('.tabs').hidden = !v;
    var due = v ? C.needsAttention(data, v.id, today()) : 0;
    var remTab = $('.tabs a[data-route="reminders"]');
    var badge = $('.badge', remTab);
    if (due && !badge) { badge = document.createElement('span'); badge.className = 'badge'; remTab.appendChild(badge); }
    if (badge) {
      if (due) { badge.textContent = num(due); badge.setAttribute('aria-label', t('attentionN', { n: due })); badge.title = t('attentionN', { n: due }); }
      else badge.remove();
    }
    document.title = (due ? '(' + due + ') ' : '') + t('pageTitle');
    $('#add-btn').hidden = !v;
    if (!v) { view.innerHTML = emptyView(); bindView(); return; }
    view.innerHTML = r === 'log' ? logView(v) : r === 'reminders' ? remindersView(v) : r === 'stats' ? statsView(v) : r === 'trip' ? tripView(v) : overviewView(v);
    bindView();
    if (r === 'trip') renderTrip();
  }

  function bindView() {
    var view = $('#view');
    function on(sel, fn) { var el = $(sel, view); if (el) el.addEventListener('click', fn); }
    on('#first-car', function () { vehicleForm(); });
    on('#sample-car', function () {
      var s = C.sampleState(today(), U().currency);
      data.vehicles = data.vehicles.concat(s.vehicles);
      ['fills', 'costs', 'readings', 'reminders'].forEach(function (k) { data[k] = data[k].concat(s[k]); });
      vehicleId = s.vehicles[0].id;
      save(); savePrefs(); render(); toast(t('sampleLoaded'));
    });
    on('#odo-btn', function () { readingForm(); });
    on('#edit-car', function () { vehicleForm(vehicle()); });
    on('#first-rem', function () { reminderForm(); });
    on('#add-rem', function () { reminderForm(); });
    on('#first-fill', function () { fillForm(); });
    on('#csv-btn', exportCsv);
    $$('[data-done]', view).forEach(function (b) { b.addEventListener('click', function () { doneForm(findRem(b.getAttribute('data-done'))); }); });
    $$('[data-edit-rem]', view).forEach(function (b) { b.addEventListener('click', function () { reminderForm(findRem(b.getAttribute('data-edit-rem'))); }); });
    $$('[data-odo]', view).forEach(function (b) { b.addEventListener('click', function () { readingForm(); }); });
    $$('[data-quick]', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = C.PRESETS.filter(function (x) { return x.key === b.getAttribute('data-quick'); })[0];
        reminderForm(null);
        $('#m-kind').value = p.key; $('#m-kind').dispatchEvent(new Event('change'));
      });
    });
    $$('[data-filter]', view).forEach(function (b) { b.addEventListener('click', function () { logFilter = b.getAttribute('data-filter'); render(); }); });
    $$('[data-entry]', view).forEach(function (b) {
      b.addEventListener('click', function () {
        var parts = b.getAttribute('data-entry').split(':'), kind = parts[0], id = parts.slice(1).join(':');
        var coll = kind === 'fill' ? data.fills : kind === 'cost' ? data.costs : data.readings;
        var item = coll.filter(function (x) { return x.id === id; })[0];
        if (item) (kind === 'fill' ? fillForm : kind === 'cost' ? costForm : readingForm)(item);
      });
    });
    var ys = $('#year-sel', view);
    if (ys) ys.addEventListener('change', function () { statsYear = ys.value; render(); });
    var tf = $('#trip-form', view);
    if (tf) {
      tf.addEventListener('submit', function (e) { e.preventDefault(); });
      tf.addEventListener('input', function () {
        trip.km = val('t-km'); trip.econ = val('t-econ'); trip.price = val('t-price'); trip.people = val('t-people'); trip.roundTrip = $('#t-round').checked;
        renderTrip();
      });
    }
  }

  function findRem(id) { return data.reminders.filter(function (r) { return r.id === id; })[0]; }

  /* ---------- wiring ---------- */

  $('#lang').addEventListener('change', function (e) { lang = e.target.value; savePrefs(); render(); });
  $('#car-select').addEventListener('change', function (e) { vehicleId = e.target.value; savePrefs(); trip.econ = ''; trip.price = ''; render(); });
  $('#theme-btn').addEventListener('click', function () {
    var dark = document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    prefs.theme = dark ? 'light' : 'dark'; applyTheme(); savePrefs();
  });
  $('#settings-btn').addEventListener('click', settingsDialog);
  $('#add-btn').addEventListener('click', addMenu);
  $('#dialog-x').addEventListener('click', closeDialog);
  $('#backdrop').addEventListener('click', closeDialog);
  $('#toast-undo').addEventListener('click', function () {
    var fn = undoFn; undoFn = null; $('#toast').hidden = true;
    if (fn) { fn(); toast(t('undone')); }
  });
  window.addEventListener('hashchange', function () { render(); var m = $('#main'); if (m) m.focus({ preventScroll: true }); try { window.scrollTo(0, 0); } catch (e) {} });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dialogOpen()) { e.preventDefault(); closeDialog(); return; }
    if (dialogOpen()) {
      if (e.key === 'Tab') { // keep focus inside the dialog
        var f = $$('button, input, select, textarea, [href]', $('#dialog')).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
        if (f.length) {
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      }
      return;
    }
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey || !vehicle()) return;
    var k = e.key.toLowerCase();
    if (k === 'f') { e.preventDefault(); fillForm(); }
    else if (k === 'e') { e.preventDefault(); costForm(); }
    else if (k === 'o') { e.preventDefault(); readingForm(); }
  });

  applyTheme();
  render();
  save();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  window.Garagely = { render: render, data: function () { return data; } };
})();
