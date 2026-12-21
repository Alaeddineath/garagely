/* Garagely core: units, fuel economy, running costs, service reminders and trip costs.
   Distances are stored in kilometres, volumes in litres and prices per litre. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GaragelyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var KM_PER_MI = 1.609344;
  var L_PER_GAL = { L: 1, galUS: 3.785411784, galUK: 4.54609 };

  var FUELS = ['petrol', 'diesel', 'lpg'];
  var CATEGORIES = ['service', 'repair', 'tyres', 'insurance', 'tax', 'inspection', 'parking', 'toll', 'wash', 'fine', 'other'];
  var ECONOMY = ['L/100km', 'km/L', 'mpgUS', 'mpgUK'];
  var DIST_UNITS = ['km', 'mi'];
  var VOL_UNITS = ['L', 'galUS', 'galUK'];
  var CURRENCIES = ['DZD', 'EUR', 'USD', 'GBP', 'MAD', 'TND', 'SAR', 'AED', 'CAD', 'CHF', 'TRY', 'EGP'];
  var COLOURS = ['red', 'blue', 'green', 'amber', 'graphite', 'white'];

  // Common jobs with the usual interval. Every one can be changed when it is added.
  var PRESETS = [
    { key: 'oil', km: 10000, months: 12, cat: 'service' },
    { key: 'airFilter', km: 20000, months: 24, cat: 'service' },
    { key: 'cabinFilter', km: 15000, months: 12, cat: 'service' },
    { key: 'brakes', km: 20000, months: 12, cat: 'repair' },
    { key: 'tyreRotation', km: 10000, months: null, cat: 'tyres' },
    { key: 'timingBelt', km: 80000, months: 60, cat: 'service' },
    { key: 'coolant', km: 40000, months: 24, cat: 'service' },
    { key: 'battery', km: null, months: 48, cat: 'repair' },
    { key: 'insurance', km: null, months: 12, cat: 'insurance' },
    { key: 'inspectionDue', km: null, months: 24, cat: 'inspection' },
    { key: 'roadTax', km: null, months: 12, cat: 'tax' }
  ];

  /* ---------- dates ---------- */

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function addDays(s, n) { var d = parseDay(s); d.setDate(d.getDate() + n); return iso(d); }
  function daysBetween(a, b) {
    var x = parseDay(a), y = parseDay(b);
    return Math.round((Date.UTC(y.getFullYear(), y.getMonth(), y.getDate()) - Date.UTC(x.getFullYear(), x.getMonth(), x.getDate())) / 864e5);
  }
  // 31 Jan + 1 month is 28 or 29 Feb, not 3 March.
  function addMonths(s, n) {
    var d = parseDay(s), day = d.getDate();
    var t = new Date(d.getFullYear(), d.getMonth() + n, 1);
    var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(day, last));
    return iso(t);
  }
  function monthKey(s) { return String(s).slice(0, 7); }
  function addMonthKey(key, n) { return monthKey(addMonths(key + '-01', n)); }

  /* ---------- units ---------- */

  function toKm(v, unit) { return unit === 'mi' ? v * KM_PER_MI : v; }
  function fromKm(km, unit) { return unit === 'mi' ? km / KM_PER_MI : km; }
  function toLitres(v, unit) { return v * (L_PER_GAL[unit] || 1); }
  function fromLitres(l, unit) { return l / (L_PER_GAL[unit] || 1); }
  // A price per gallon is a smaller price per litre.
  function pricePerLitre(p, unit) { return p / (L_PER_GAL[unit] || 1); }
  function pricePerUnit(pl, unit) { return pl * (L_PER_GAL[unit] || 1); }

  function economy(litres, km, mode) {
    if (!(litres > 0 && km > 0)) return null;
    switch (mode) {
      case 'km/L': return km / litres;
      case 'mpgUS': return (km / KM_PER_MI) / (litres / L_PER_GAL.galUS);
      case 'mpgUK': return (km / KM_PER_MI) / (litres / L_PER_GAL.galUK);
      default: return litres / km * 100;
    }
  }
  // Turn a figure in any economy unit back into litres per 100 km.
  function toLper100(value, mode) {
    if (!(value > 0)) return null;
    switch (mode) {
      case 'km/L': return 100 / value;
      case 'mpgUS': return 100 * L_PER_GAL.galUS / (value * KM_PER_MI);
      case 'mpgUK': return 100 * L_PER_GAL.galUK / (value * KM_PER_MI);
      default: return value;
    }
  }
  function lowerIsBetter(mode) { return mode === 'L/100km' || !mode; }

  // Fill in the third of volume, price and total from the other two.
  function completeFill(f) {
    var v = num(f.volume), p = num(f.price), t = num(f.total);
    if (v > 0 && p > 0 && !(t > 0)) t = v * p;
    else if (v > 0 && t > 0 && !(p > 0)) p = t / v;
    else if (p > 0 && t > 0 && !(v > 0)) v = t / p;
    return { volume: v > 0 ? v : null, price: p > 0 ? p : null, total: t > 0 ? t : null };
  }
  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : null;
    if (v == null) return null;
    var s = String(v).trim().replace(/\s/g, '');
    if (!s) return null;
    // Arabic-Indic and Persian digits, Arabic decimal separator, and a comma used as the decimal point.
    s = s.replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; })
         .replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x6f0; })
         .replace(/٫/g, '.').replace(/٬/g, '');
    if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    else s = s.replace(',', '.');
    var n = Number(s);
    return isFinite(n) ? n : null;
  }

  /* ---------- fuel economy ---------- */

  function byOdo(a, b) { return a.odo - b.odo || (a.date < b.date ? -1 : a.date > b.date ? 1 : 0); }

  // The full-tank method: the fuel put in between two full fill-ups, divided by the distance between them.
  // Partial fill-ups are added to the next full one. A fill-up marked "missed" (one before it was not logged)
  // breaks the chain, so that stretch is left out rather than reported wrong.
  function segments(fills) {
    var list = (fills || []).filter(function (f) { return f.odo != null && f.volume > 0; }).sort(byOdo);
    var out = [], anchor = null, litres = 0, cost = 0, broken = false;
    list.forEach(function (f) {
      if (!anchor) { if (f.full) anchor = f; return; }
      if (f.missed) broken = true;
      litres += f.volume; cost += f.total || 0;
      if (f.full) {
        var km = f.odo - anchor.odo;
        if (!broken && km > 0) {
          out.push({ id: f.id, from: anchor.date, date: f.date, fromOdo: anchor.odo, toOdo: f.odo, km: km, litres: litres, cost: cost, lPer100: litres / km * 100 });
        }
        anchor = f; litres = 0; cost = 0; broken = false;
      }
    });
    return out;
  }

  function economySummary(fills) {
    var segs = segments(fills);
    if (!segs.length) return { count: 0, segments: segs, avg: null, last: null, best: null, worst: null };
    var l = 0, k = 0, best = segs[0], worst = segs[0];
    segs.forEach(function (s) {
      l += s.litres; k += s.km;
      if (s.lPer100 < best.lPer100) best = s;
      if (s.lPer100 > worst.lPer100) worst = s;
    });
    return { count: segs.length, segments: segs, avg: l / k * 100, last: segs[segs.length - 1], best: best, worst: worst };
  }

  // Compare the latest full-tank figure with the average: positive means it used more fuel.
  function lastVsAvg(summary) {
    if (!summary.last || summary.count < 2 || !summary.avg) return null;
    return (summary.last.lPer100 - summary.avg) / summary.avg;
  }

  /* ---------- odometer ---------- */

  // Every dated odometer reading we know for one vehicle.
  function odoPoints(state, vehicleId) {
    var pts = [];
    function add(date, odo) { if (date && odo != null && isFinite(odo)) pts.push({ date: date, odo: odo }); }
    var v = findVehicle(state, vehicleId);
    if (v && v.startOdo != null) add(v.startDate, v.startOdo);
    (state.fills || []).forEach(function (f) { if (f.vehicleId === vehicleId) add(f.date, f.odo); });
    (state.costs || []).forEach(function (c) { if (c.vehicleId === vehicleId) add(c.date, c.odo); });
    (state.readings || []).forEach(function (r) { if (r.vehicleId === vehicleId) add(r.date, r.odo); });
    (state.reminders || []).forEach(function (r) { if (r.vehicleId === vehicleId) add(r.lastDate, r.lastOdo); });
    pts.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.odo - b.odo; });
    return pts;
  }

  function latestReading(points) {
    var best = null;
    points.forEach(function (p) { if (!best || p.odo > best.odo || (p.odo === best.odo && p.date > best.date)) best = p; });
    return best;
  }

  // Kilometres a day, from the readings of the last six months (or all of them if that is too short).
  function dailyKm(points) {
    if (points.length < 2) return null;
    var last = points[points.length - 1];
    var from = addDays(last.date, -183);
    var recent = points.filter(function (p) { return p.date >= from; });
    var use = recent.length >= 2 && daysBetween(recent[0].date, last.date) >= 14 ? recent : points;
    var first = use[0], end = use[use.length - 1];
    var hi = latestReading(use);
    var days = daysBetween(first.date, end.date);
    if (days < 7) return null;
    var rate = (hi.odo - first.odo) / days;
    return rate > 0 ? rate : null;
  }

  // The odometer on a given day, by straight lines between readings (held flat outside them).
  function odoAt(points, date) {
    if (!points.length) return null;
    if (date <= points[0].date) return points[0].odo;
    var last = points[points.length - 1];
    if (date >= last.date) return latestReading(points).odo;
    for (var i = 1; i < points.length; i++) {
      var a = points[i - 1], b = points[i];
      if (date <= b.date) {
        var span = daysBetween(a.date, b.date);
        return span ? a.odo + (b.odo - a.odo) * daysBetween(a.date, date) / span : b.odo;
      }
    }
    return last.odo;
  }

  function distanceBetween(points, from, to) {
    if (points.length < 2) return 0;
    var a = odoAt(points, from), b = odoAt(points, to);
    return Math.max(0, b - a);
  }

  // Is a new reading lower than one before it, or higher than one after it?
  function odoProblem(state, vehicleId, date, odo, ignoreId) {
    var before = null, after = null;
    function look(e) {
      if (e.vehicleId !== vehicleId || e.odo == null || e.id === ignoreId) return;
      if (e.date <= date && (!before || e.date > before.date || (e.date === before.date && e.odo > before.odo))) before = e;
      if (e.date > date && (!after || e.date < after.date)) after = e;
    }
    (state.fills || []).forEach(look); (state.readings || []).forEach(look); (state.costs || []).forEach(look);
    if (before && odo < before.odo) return { kind: 'low', other: before };
    if (after && odo > after.odo) return { kind: 'high', other: after };
    return null;
  }

  /* ---------- reminders ---------- */

  // ctx: { odo, odoDate, rate, today }
  function reminderStatus(rem, ctx) {
    var r = { status: 'unset', dueOdo: null, kmLeft: null, dueDate: null, kmDate: null, date: null, daysLeft: null, likely: false, progress: 0 };
    var hasKm = rem.everyKm > 0 && rem.lastOdo != null;
    var hasTime = rem.everyMonths > 0 && !!rem.lastDate;
    if (!hasKm && !hasTime) return r;
    var progress = 0;
    if (hasKm) {
      r.dueOdo = rem.lastOdo + rem.everyKm;
      r.kmLeft = ctx.odo != null ? r.dueOdo - ctx.odo : r.dueOdo - rem.lastOdo;
      if (ctx.rate > 0 && ctx.odoDate) r.kmDate = addDays(ctx.odoDate, Math.max(0, Math.round(r.kmLeft / ctx.rate)));
      if (ctx.odo != null) progress = Math.max(progress, (ctx.odo - rem.lastOdo) / rem.everyKm);
    }
    if (hasTime) {
      r.dueDate = addMonths(rem.lastDate, rem.everyMonths);
      var span = daysBetween(rem.lastDate, r.dueDate);
      progress = Math.max(progress, span > 0 ? daysBetween(rem.lastDate, ctx.today) / span : 1);
    }
    r.date = r.dueDate && r.kmDate ? (r.dueDate < r.kmDate ? r.dueDate : r.kmDate) : (r.dueDate || r.kmDate);
    if (r.date) r.daysLeft = daysBetween(ctx.today, r.date);
    r.progress = Math.max(0, Math.min(1.2, progress));
    var kmOver = r.kmLeft != null && r.kmLeft < 0;
    var timeOver = r.dueDate != null && r.dueDate < ctx.today;
    var kmNear = r.kmLeft != null && r.kmLeft <= Math.max(500, rem.everyKm * 0.1);
    if (kmOver || timeOver) r.status = 'overdue';
    else if (kmNear || (r.daysLeft != null && r.daysLeft <= 30)) r.status = 'soon';
    else r.status = 'ok';
    // The distance should be reached by now at the usual pace, but no reading shows it yet.
    r.likely = !kmOver && !timeOver && r.kmDate != null && r.kmDate < ctx.today;
    return r;
  }

  var STATUS_ORDER = { overdue: 0, soon: 1, ok: 2, unset: 3 };
  function sortReminders(list) {
    return list.slice().sort(function (a, b) {
      var s = STATUS_ORDER[a.info.status] - STATUS_ORDER[b.info.status];
      if (s) return s;
      var ad = a.info.date || '9999', bd = b.info.date || '9999';
      return ad < bd ? -1 : ad > bd ? 1 : 0;
    });
  }

  function remindersFor(state, vehicleId, today) {
    var pts = odoPoints(state, vehicleId);
    var latest = latestReading(pts);
    var ctx = { odo: latest ? latest.odo : null, odoDate: latest ? latest.date : null, rate: dailyKm(pts), today: today };
    var list = (state.reminders || []).filter(function (r) { return r.vehicleId === vehicleId; })
      .map(function (r) { return { rem: r, info: reminderStatus(r, ctx) }; });
    return sortReminders(list);
  }

  /* ---------- costs ---------- */

  // Fill-ups and other costs in one list, newest first.
  function entries(state, vehicleId) {
    var out = [];
    (state.fills || []).forEach(function (f) {
      if (f.vehicleId === vehicleId) out.push({ kind: 'fill', id: f.id, date: f.date, odo: f.odo, cat: 'fuel', amount: f.total || 0, item: f });
    });
    (state.costs || []).forEach(function (c) {
      if (c.vehicleId === vehicleId) out.push({ kind: 'cost', id: c.id, date: c.date, odo: c.odo, cat: c.category, amount: c.amount || 0, item: c });
    });
    (state.readings || []).forEach(function (r) {
      if (r.vehicleId === vehicleId) out.push({ kind: 'reading', id: r.id, date: r.date, odo: r.odo, cat: null, amount: 0, item: r });
    });
    out.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (b.odo || 0) - (a.odo || 0); });
    return out;
  }

  function spend(list, from, to) {
    var res = { total: 0, fuel: 0, other: 0, byCat: {} };
    list.forEach(function (e) {
      if (e.kind === 'reading' || e.date < from || e.date > to) return;
      res.total += e.amount;
      if (e.cat === 'fuel') res.fuel += e.amount; else res.other += e.amount;
      res.byCat[e.cat] = (res.byCat[e.cat] || 0) + e.amount;
    });
    return res;
  }

  // Twelve months (or n) ending with the given month, oldest first.
  function monthly(list, endKey, n) {
    var months = [], idx = {};
    for (var i = n - 1; i >= 0; i--) {
      var k = addMonthKey(endKey, -i);
      idx[k] = months.length;
      months.push({ month: k, fuel: 0, other: 0, litres: 0 });
    }
    list.forEach(function (e) {
      if (e.kind === 'reading') return;
      var j = idx[monthKey(e.date)];
      if (j === undefined) return;
      if (e.cat === 'fuel') { months[j].fuel += e.amount; months[j].litres += e.item.volume || 0; }
      else months[j].other += e.amount;
    });
    return months;
  }

  function yearStats(state, vehicleId, year, today) {
    var from = year + '-01-01', to = year + '-12-31';
    var end = to < today ? to : today;
    var list = entries(state, vehicleId);
    var s = spend(list, from, to);
    var pts = odoPoints(state, vehicleId);
    var km = pts.length ? distanceBetween(pts, from, end) : 0;
    var fills = (state.fills || []).filter(function (f) { return f.vehicleId === vehicleId && f.date >= from && f.date <= to; });
    var litres = fills.reduce(function (a, f) { return a + (f.volume || 0); }, 0);
    var segs = segments((state.fills || []).filter(function (f) { return f.vehicleId === vehicleId; }))
      .filter(function (sg) { return sg.date >= from && sg.date <= to; });
    var sl = 0, sk = 0;
    segs.forEach(function (sg) { sl += sg.litres; sk += sg.km; });
    var priced = fills.filter(function (f) { return f.price > 0; });
    var avgPrice = priced.length ? priced.reduce(function (a, f) { return a + f.price * f.volume; }, 0) / priced.reduce(function (a, f) { return a + f.volume; }, 0) : null;
    return {
      year: year, spend: s, km: km, litres: litres, fills: fills.length,
      avgLper100: sk > 0 ? sl / sk * 100 : null,
      costPerKm: km > 0 ? s.total / km : null,
      fuelPerKm: km > 0 ? s.fuel / km : null,
      avgPrice: avgPrice
    };
  }

  // Price per litre over time, for the chart.
  function priceHistory(state, vehicleId) {
    return (state.fills || []).filter(function (f) { return f.vehicleId === vehicleId && f.price > 0; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
      .map(function (f) { return { date: f.date, price: f.price }; });
  }

  function lastPrice(state, vehicleId) {
    var h = priceHistory(state, vehicleId);
    return h.length ? h[h.length - 1].price : null;
  }

  /* ---------- trip ---------- */

  function tripCost(o) {
    var km = (o.km || 0) * (o.roundTrip ? 2 : 1);
    if (!(km > 0) || !(o.lPer100 > 0)) return null;
    var litres = km * o.lPer100 / 100;
    var cost = o.pricePerLitre > 0 ? litres * o.pricePerLitre : null;
    var people = Math.max(1, Math.round(o.people || 1));
    var tanks = o.tank > 0 ? litres / o.tank : null;
    return { km: km, litres: litres, cost: cost, perPerson: cost != null ? cost / people : null, people: people, tanks: tanks };
  }

  /* ---------- first-run settings ---------- */

  var REGION_CURRENCY = { DZ: 'DZD', MA: 'MAD', TN: 'TND', US: 'USD', GB: 'GBP', SA: 'SAR', AE: 'AED', CA: 'CAD', CH: 'CHF', TR: 'TRY', EG: 'EGP' };
  var EURO = ['FR', 'BE', 'DE', 'ES', 'IT', 'NL', 'PT', 'IE', 'AT', 'FI', 'GR', 'LU'];
  // Units and currency from the browser's languages, e.g. en-US gets miles, US gallons and dollars.
  function guessSettings(languages) {
    var s = { dist: 'km', vol: 'L', econ: 'L/100km', currency: null };
    (languages || []).some(function (tag) {
      var parts = String(tag).split(/[-_]/), lang = parts[0].toLowerCase(), region = (parts[1] || '').toUpperCase();
      if (region === 'US') { s.dist = 'mi'; s.vol = 'galUS'; s.econ = 'mpgUS'; }
      else if (region === 'GB') { s.dist = 'mi'; s.econ = 'mpgUK'; }
      if (region && (REGION_CURRENCY[region] || EURO.indexOf(region) >= 0)) { s.currency = REGION_CURRENCY[region] || 'EUR'; return true; }
      if (!s.currency && lang === 'ar') s.currency = 'DZD';
      if (!s.currency && lang === 'fr') s.currency = 'EUR';
      return false;
    });
    s.currency = s.currency || 'EUR';
    return s;
  }

  /* ---------- records ---------- */

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function emptyState() {
    return { version: 1, vehicles: [], fills: [], costs: [], readings: [], reminders: [] };
  }
  function findVehicle(state, id) {
    for (var i = 0; i < (state.vehicles || []).length; i++) if (state.vehicles[i].id === id) return state.vehicles[i];
    return null;
  }
  function removeVehicle(state, id) {
    state.vehicles = state.vehicles.filter(function (v) { return v.id !== id; });
    ['fills', 'costs', 'readings', 'reminders'].forEach(function (k) {
      state[k] = state[k].filter(function (e) { return e.vehicleId !== id; });
    });
  }

  // Marking a job done resets its clock from that day and reading.
  // How many reminders want a look now: overdue, due soon, or likely due soon from the driving pace.
  function needsAttention(state, vehicleId, today) {
    return remindersFor(state, vehicleId, today).filter(function (x) {
      return x.info.status === 'overdue' || x.info.status === 'soon' || x.info.likely;
    }).length;
  }

  function markDone(rem, date, odo) {
    rem.lastDate = date;
    if (odo != null) rem.lastOdo = odo;
    rem.history = (rem.history || []).concat([{ date: date, odo: odo }]).slice(-20);
  }

  function validState(obj) {
    return !!obj && typeof obj === 'object' && Array.isArray(obj.vehicles) &&
      ['fills', 'costs', 'readings', 'reminders'].every(function (k) { return obj[k] == null || Array.isArray(obj[k]); });
  }
  function normalise(obj) {
    var s = emptyState();
    s.vehicles = obj.vehicles.filter(function (v) { return v && v.id; });
    ['fills', 'costs', 'readings', 'reminders'].forEach(function (k) { s[k] = (obj[k] || []).filter(function (e) { return e && e.id && e.vehicleId; }); });
    return s;
  }

  /* ---------- CSV ---------- */

  function csvCell(v) {
    if (v == null) return '';
    var s = String(v);
    if (/^[=+\-@]/.test(s) && !/^-?\d/.test(s)) s = "'" + s; // keep spreadsheets from running it as a formula
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function round(v, d) { if (v == null) return ''; var f = Math.pow(10, d); return Math.round(v * f) / f; }

  // One row per entry, in the units the person uses.
  function toCsv(state, vehicleId, u, labels) {
    var L = labels || {};
    var head = ['date', 'type', 'odometer (' + u.dist + ')', 'volume (' + u.vol + ')', 'price per ' + u.vol, 'total (' + u.currency + ')', 'full tank', 'category', 'title', 'note'];
    var rows = [head];
    entries(state, vehicleId).slice().reverse().forEach(function (e) {
      var it = e.item;
      var odo = e.odo != null ? round(fromKm(e.odo, u.dist), 0) : '';
      if (e.kind === 'fill') {
        rows.push([e.date, L.fill || 'fuel', odo, round(fromLitres(it.volume, u.vol), 2), it.price ? round(pricePerUnit(it.price, u.vol), 3) : '', round(it.total, 2), it.full ? 'yes' : 'no', 'fuel', it.station || '', it.note || '']);
      } else if (e.kind === 'cost') {
        rows.push([e.date, L.cost || 'expense', odo, '', '', round(it.amount, 2), '', it.category, it.title || '', it.note || '']);
      } else {
        rows.push([e.date, L.reading || 'odometer', odo, '', '', '', '', '', '', it.note || '']);
      }
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  /* ---------- sample data ---------- */

  // A year of believable history for a small petrol car, so the charts have something to show.
  function sampleState(today, currency) {
    var dz = currency === 'DZD';
    var price = dz ? 45.62 : 1.82;
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var s = emptyState();
    var start = addDays(today, -360);
    var v = { id: 'sample-car', name: 'Symbol', make: 'Renault', model: 'Symbol', year: 2018, plate: '', fuel: 'petrol', tank: 50, colour: 'blue', startOdo: 61200, startDate: start, sample: true };
    s.vehicles.push(v);
    var odo = 61200, date = start, i = 0;
    s.fills.push({ id: 'sf0', vehicleId: v.id, date: date, odo: odo, volume: 38, price: price, total: 38 * price, full: true });
    while (true) {
      var gap = 8 + Math.floor(rnd() * 7);
      var nd = addDays(date, gap);
      if (nd > addDays(today, -2)) break;
      date = nd; i++;
      var km = Math.round(gap * (36 + rnd() * 14));
      odo += km;
      var l100 = 6.4 + (rnd() - 0.5) * 1.1 + (/-0[6-8]-/.test(date) ? 0.6 : 0); // summer air-conditioning
      var partial = i % 9 === 4;
      var litres = Math.round(km * l100 / 100 * (partial ? 0.55 : 1) * 100) / 100;
      var p = Math.round(price * (dz ? 1 : (1 + (rnd() - 0.5) * 0.06)) * 1000) / 1000;
      s.fills.push({ id: 'sf' + i, vehicleId: v.id, date: date, odo: odo, volume: litres, price: p, total: Math.round(litres * p * 100) / 100, full: !partial, station: dz && i % 3 ? 'Naftal' : '' });
      if (partial) { // the rest goes in at the next fill-up
        var carry = km * l100 / 100 - litres;
        s.fills[s.fills.length - 1].carry = carry;
      }
    }
    // Put the fuel from partial fill-ups back where the full-tank method expects it.
    for (var j = 1; j < s.fills.length; j++) {
      var prev = s.fills[j - 1];
      if (prev.carry) { var f = s.fills[j]; f.volume = Math.round((f.volume + prev.carry) * 100) / 100; f.total = Math.round(f.volume * f.price * 100) / 100; delete prev.carry; }
    }
    var C = dz ? { ins: 28500, oil: 6800, wash: 600, park: 100, tyres: 34000, tax: 3000, insp: 2500, brakes: 9500 }
               : { ins: 640, oil: 140, wash: 12, park: 3, tyres: 420, tax: 180, insp: 85, brakes: 210 };
    function cost(id, days, cat, amount, title, odoOffset) {
      var d = addDays(start, days);
      s.costs.push({ id: id, vehicleId: v.id, date: d, odo: odoOffset ? odoAt(odoPoints(s, v.id), d) | 0 : null, category: cat, amount: amount, title: title });
    }
    cost('sc1', 3, 'insurance', C.ins, 'Annual policy');
    cost('sc2', 40, 'service', C.oil, 'Oil and filter', true);
    cost('sc3', 75, 'wash', C.wash, '');
    cost('sc4', 110, 'parking', C.park * 4, '');
    cost('sc5', 150, 'tyres', C.tyres, 'Two front tyres', true);
    cost('sc6', 190, 'tax', C.tax, 'Road tax sticker');
    cost('sc7', 230, 'service', C.oil, 'Oil and filter', true);
    cost('sc8', 262, 'wash', C.wash, '');
    cost('sc9', 300, 'repair', C.brakes, 'Front brake pads', true);
    cost('sc10', 330, 'parking', C.park * 3, '');
    var pts = odoPoints(s, v.id);
    s.reminders.push({ id: 'sr1', vehicleId: v.id, kind: 'oil', title: '', everyKm: 10000, everyMonths: 12, lastDate: addDays(start, 230), lastOdo: odoAt(pts, addDays(start, 230)) | 0 });
    s.reminders.push({ id: 'sr2', vehicleId: v.id, kind: 'insurance', title: '', everyKm: null, everyMonths: 12, lastDate: addDays(start, 3), lastOdo: null });
    s.reminders.push({ id: 'sr3', vehicleId: v.id, kind: 'inspectionDue', title: '', everyKm: null, everyMonths: 24, lastDate: addDays(today, -700), lastOdo: null });
    s.reminders.push({ id: 'sr4', vehicleId: v.id, kind: 'brakes', title: '', everyKm: 20000, everyMonths: 12, lastDate: addDays(start, 300), lastOdo: odoAt(pts, addDays(start, 300)) | 0 });
    s.reminders.push({ id: 'sr5', vehicleId: v.id, kind: 'timingBelt', title: '', everyKm: 80000, everyMonths: 60, lastDate: addDays(today, -1500), lastOdo: 1500 });
    return s;
  }

  return {
    KM_PER_MI: KM_PER_MI, L_PER_GAL: L_PER_GAL, FUELS: FUELS, CATEGORIES: CATEGORIES, ECONOMY: ECONOMY,
    DIST_UNITS: DIST_UNITS, VOL_UNITS: VOL_UNITS, CURRENCIES: CURRENCIES, COLOURS: COLOURS, PRESETS: PRESETS,
    iso: iso, parseDay: parseDay, addDays: addDays, addMonths: addMonths, daysBetween: daysBetween, monthKey: monthKey, addMonthKey: addMonthKey,
    toKm: toKm, fromKm: fromKm, toLitres: toLitres, fromLitres: fromLitres, pricePerLitre: pricePerLitre, pricePerUnit: pricePerUnit,
    economy: economy, toLper100: toLper100, lowerIsBetter: lowerIsBetter, completeFill: completeFill, num: num,
    segments: segments, economySummary: economySummary, lastVsAvg: lastVsAvg,
    odoPoints: odoPoints, latestReading: latestReading, dailyKm: dailyKm, odoAt: odoAt, distanceBetween: distanceBetween, odoProblem: odoProblem,
    reminderStatus: reminderStatus, remindersFor: remindersFor, sortReminders: sortReminders, needsAttention: needsAttention, markDone: markDone,
    entries: entries, spend: spend, monthly: monthly, yearStats: yearStats, priceHistory: priceHistory, lastPrice: lastPrice,
    tripCost: tripCost, guessSettings: guessSettings, uid: uid, emptyState: emptyState, findVehicle: findVehicle, removeVehicle: removeVehicle,
    validState: validState, normalise: normalise, toCsv: toCsv, csvCell: csvCell, sampleState: sampleState
  };
});
