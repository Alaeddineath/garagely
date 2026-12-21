'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} is not close to ${b}`);
const fill = (id, date, odo, volume, full = true, extra = {}) => ({ id, vehicleId: 'v', date, odo, volume, price: 2, total: volume * 2, full, ...extra });

test('dates: months clamp to the last day and day counts ignore clock changes', () => {
  assert.equal(C.addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(C.addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(C.addMonths('2026-11-15', 3), '2027-02-15');
  assert.equal(C.daysBetween('2026-03-28', '2026-04-02'), 5);
  assert.equal(C.parseDay('2026-02-30'), null);
  assert.equal(C.addMonthKey('2026-12', 1), '2027-01');
});

test('units: miles, gallons and every economy unit round-trip', () => {
  near(C.toKm(100, 'mi'), 160.9344);
  near(C.fromKm(C.toKm(42, 'mi'), 'mi'), 42);
  near(C.toLitres(1, 'galUS'), 3.785411784);
  near(C.pricePerLitre(4.5, 'galUK') * 4.54609, 4.5);
  near(C.economy(6, 100, 'L/100km'), 6);
  near(C.economy(5, 100, 'km/L'), 20);
  near(C.economy(C.toLitres(1, 'galUS'), C.toKm(30, 'mi'), 'mpgUS'), 30);
  near(C.economy(C.toLitres(1, 'galUK'), C.toKm(40, 'mi'), 'mpgUK'), 40);
  for (const mode of C.ECONOMY) near(C.toLper100(C.economy(7.2, 100, mode), mode), 7.2);
  assert.equal(C.economy(0, 100, 'km/L'), null);
  assert.ok(C.lowerIsBetter('L/100km'));
  assert.ok(!C.lowerIsBetter('mpgUS'));
});

test('numbers typed with commas, Arabic digits or thousands separators', () => {
  assert.equal(C.num('42,5'), 42.5);
  assert.equal(C.num('١٢٣٫٥'), 123.5);
  assert.equal(C.num('12 345'), 12345);
  assert.equal(C.num('1,234,567'), 1234567);
  assert.equal(C.num(''), null);
  assert.equal(C.num('abc'), null);
});

test('a fill-up works out the third of volume, price and total', () => {
  assert.deepEqual(C.completeFill({ volume: 40, price: 2 }), { volume: 40, price: 2, total: 80 });
  assert.deepEqual(C.completeFill({ volume: 40, total: 90 }), { volume: 40, price: 2.25, total: 90 });
  assert.deepEqual(C.completeFill({ price: 2, total: 50 }), { volume: 25, price: 2, total: 50 });
  assert.deepEqual(C.completeFill({ volume: '', price: 2 }), { volume: null, price: 2, total: null });
});

test('full-tank method: partial fill-ups join the next full one', () => {
  const segs = C.segments([
    fill('a', '2026-01-01', 1000, 40),
    fill('b', '2026-01-08', 1300, 10, false),
    fill('c', '2026-01-15', 1600, 26),
    fill('d', '2026-01-25', 2100, 30)
  ]);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].km, 600);
  assert.equal(segs[0].litres, 36);
  near(segs[0].lPer100, 6);
  near(segs[1].lPer100, 6);
});

test('full-tank method: a missed fill-up leaves that stretch out, and order is by odometer', () => {
  const segs = C.segments([
    fill('d', '2026-02-01', 2000, 30),
    fill('a', '2026-01-01', 1000, 40),
    fill('b', '2026-01-10', 1500, 30, true, { missed: true }),
    fill('c', '2026-01-20', 1500 + 400, 28)
  ]);
  // a -> b is broken by the missed fill-up; b -> c and c -> d count.
  assert.deepEqual(segs.map((s) => s.id), ['c', 'd']);
  near(segs[0].lPer100, 7);
  const sum = C.economySummary([fill('a', '2026-01-01', 1000, 40), fill('b', '2026-01-10', 1500, 30), fill('c', '2026-01-20', 2000, 40)]);
  near(sum.avg, 7);
  assert.equal(sum.best.id, 'b');
  assert.equal(sum.worst.id, 'c');
  near(C.lastVsAvg(sum), 8 / 7 - 1);
});

test('no economy until there are two full fill-ups', () => {
  assert.equal(C.economySummary([fill('a', '2026-01-01', 1000, 40, false), fill('b', '2026-01-05', 1200, 20)]).count, 0);
  assert.equal(C.economySummary([]).avg, null);
});

const state = () => ({
  vehicles: [{ id: 'v', name: 'Car', startOdo: 10000, startDate: '2026-01-01' }],
  fills: [fill('f1', '2026-03-01', 12000, 40), fill('f2', '2026-05-01', 16000, 40)],
  costs: [{ id: 'c1', vehicleId: 'v', date: '2026-04-01', odo: null, category: 'insurance', amount: 500 }],
  readings: [{ id: 'r1', vehicleId: 'v', date: '2026-06-30', odo: 18000 }],
  reminders: []
});

test('odometer: readings from every source, pace and distance between dates', () => {
  const s = state();
  const pts = C.odoPoints(s, 'v');
  assert.equal(pts.length, 4);
  assert.deepEqual(C.latestReading(pts), { date: '2026-06-30', odo: 18000 });
  near(C.dailyKm(pts), 8000 / C.daysBetween('2026-01-01', '2026-06-30'));
  near(C.odoAt(pts, '2026-04-01'), 12000 + 4000 * 31 / 61);
  assert.equal(C.odoAt(pts, '2025-12-01'), 10000);
  assert.equal(C.odoAt(pts, '2027-01-01'), 18000);
  near(C.distanceBetween(pts, '2026-03-01', '2026-05-01'), 4000);
  assert.equal(C.dailyKm([{ date: '2026-01-01', odo: 1 }, { date: '2026-01-03', odo: 100 }]), null);
});

test('odometer: a reading lower than an earlier one is caught', () => {
  const s = state();
  assert.equal(C.odoProblem(s, 'v', '2026-04-10', 11000).kind, 'low');
  assert.equal(C.odoProblem(s, 'v', '2026-04-10', 17000).kind, 'high');
  assert.equal(C.odoProblem(s, 'v', '2026-04-10', 14000), null);
  assert.equal(C.odoProblem(s, 'v', '2026-05-01', 11500, 'f2').kind, 'low');
  assert.equal(C.odoProblem(s, 'v', '2026-05-01', 15000, 'f2'), null);
});

test('reminders: due by distance or by date, whichever comes first', () => {
  const ctx = { odo: 18000, odoDate: '2026-06-30', rate: 50, today: '2026-07-01' };
  const oil = C.reminderStatus({ everyKm: 10000, everyMonths: 12, lastOdo: 10000, lastDate: '2026-01-01' }, ctx);
  assert.equal(oil.dueOdo, 20000);
  assert.equal(oil.kmLeft, 2000);
  assert.equal(oil.kmDate, '2026-08-09');
  assert.equal(oil.dueDate, '2027-01-01');
  assert.equal(oil.date, '2026-08-09');
  assert.equal(oil.daysLeft, 39);
  assert.equal(oil.status, 'ok');
  const soon = C.reminderStatus({ everyKm: 10000, lastOdo: 9000, lastDate: '2026-01-01' }, ctx);
  assert.equal(soon.status, 'soon');
  const over = C.reminderStatus({ everyKm: 5000, lastOdo: 12000, lastDate: '2026-01-01' }, ctx);
  assert.equal(over.status, 'overdue');
  assert.equal(over.kmLeft, -1000);
  const byTime = C.reminderStatus({ everyMonths: 12, lastDate: '2025-06-15' }, ctx);
  assert.equal(byTime.status, 'overdue');
  const unset = C.reminderStatus({ everyKm: 10000 }, ctx);
  assert.equal(unset.status, 'unset');
});

test('reminders: likely due when the usual pace says so but no reading shows it', () => {
  const ctx = { odo: 18000, odoDate: '2026-03-01', rate: 50, today: '2026-07-01' };
  const r = C.reminderStatus({ everyKm: 10000, lastOdo: 10000, lastDate: '2026-01-01' }, ctx);
  assert.equal(r.status, 'soon');
  assert.ok(r.likely);
});

test('reminders: marking done restarts the clock and they sort overdue first', () => {
  const s = state();
  s.reminders = [
    { id: 'a', vehicleId: 'v', everyMonths: 12, lastDate: '2026-06-01' },
    { id: 'b', vehicleId: 'v', everyKm: 5000, lastOdo: 12000, lastDate: '2026-03-01' },
    { id: 'c', vehicleId: 'v', everyKm: 5000 }
  ];
  assert.deepEqual(C.remindersFor(s, 'v', '2026-07-01').map((x) => x.rem.id), ['b', 'a', 'c']);
  C.markDone(s.reminders[1], '2026-07-01', 18000);
  assert.equal(s.reminders[1].lastOdo, 18000);
  assert.equal(s.reminders[1].history.length, 1);
  assert.equal(C.remindersFor(s, 'v', '2026-07-01')[0].rem.id, 'b');
  assert.equal(C.remindersFor(s, 'v', '2026-07-01')[0].info.status, 'ok');
});

test('costs: spend by category, by month and per kilometre', () => {
  const s = state();
  const list = C.entries(s, 'v');
  assert.equal(list[0].kind, 'reading');
  const sp = C.spend(list, '2026-01-01', '2026-12-31');
  assert.equal(sp.total, 660);
  assert.equal(sp.fuel, 160);
  assert.equal(sp.byCat.insurance, 500);
  const months = C.monthly(list, '2026-06', 6);
  assert.deepEqual(months.map((m) => m.month), ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06']);
  assert.equal(months[2].fuel, 80);
  assert.equal(months[2].litres, 40);
  assert.equal(months[3].other, 500);
  const y = C.yearStats(s, 'v', 2026, '2026-07-01');
  assert.equal(y.km, 8000);
  near(y.costPerKm, 660 / 8000);
  near(y.avgLper100, 1);
  assert.equal(y.avgPrice, 2);
  assert.equal(y.fills, 2);
});

test('trip cost: round trip, split between people and tanks needed', () => {
  const r = C.tripCost({ km: 300, lPer100: 6, pricePerLitre: 2, roundTrip: true, people: 3, tank: 45 });
  assert.equal(r.km, 600);
  near(r.litres, 36);
  near(r.cost, 72);
  near(r.perPerson, 24);
  near(r.tanks, 0.8);
  assert.equal(C.tripCost({ km: 0, lPer100: 6 }), null);
  assert.equal(C.tripCost({ km: 100, lPer100: 6 }).cost, null);
});

test('removing a vehicle removes everything logged for it', () => {
  const s = state();
  s.vehicles.push({ id: 'w', name: 'Other' });
  s.fills.push(fill('x', '2026-01-01', 1, 1, true, { vehicleId: 'w' }));
  C.removeVehicle(s, 'v');
  assert.deepEqual(s.vehicles.map((v) => v.id), ['w']);
  assert.deepEqual(s.fills.map((f) => f.id), ['x']);
  assert.equal(s.costs.length + s.readings.length, 0);
});

test('backups are checked before they replace anything', () => {
  assert.ok(C.validState(C.emptyState()));
  assert.ok(!C.validState({ vehicles: 'no' }));
  assert.ok(!C.validState(null));
  const n = C.normalise({ vehicles: [{ id: 'v' }, null], fills: [{ id: 'f', vehicleId: 'v' }, { id: 'bad' }] });
  assert.equal(n.vehicles.length, 1);
  assert.equal(n.fills.length, 1);
  assert.deepEqual(n.readings, []);
});

test('CSV export uses the chosen units and is safe to open in a spreadsheet', () => {
  const s = state();
  s.costs[0].title = '=HYPERLINK("x")';
  const csv = C.toCsv(s, 'v', { dist: 'mi', vol: 'galUS', currency: 'EUR' });
  const lines = csv.trim().split('\r\n');
  assert.match(lines[0], /odometer \(mi\),volume \(galUS\)/);
  assert.equal(lines.length, 5);
  assert.match(lines[1], /^2026-03-01,fuel,7456,10\.57,/);
  assert.ok(lines.some((l) => l.includes(`"'=HYPERLINK(""x"")"`)));
  assert.equal(C.csvCell('-12'), '-12');
});

test('the sample car has a year of consistent history', () => {
  const s = C.sampleState('2026-12-21', 'DZD');
  assert.equal(s.vehicles.length, 1);
  assert.ok(s.fills.length > 25);
  const e = C.economySummary(s.fills);
  assert.ok(e.avg > 5.5 && e.avg < 7.5, String(e.avg));
  const r = C.remindersFor(s, 'sample-car', '2026-12-21');
  assert.equal(r.length, 5);
  assert.ok(r.every((x) => x.info.status !== 'unset'));
  assert.ok(C.sampleState('2026-12-21', 'EUR').fills[3].price < 3);
});

test('first-run units and currency follow the browser', () => {
  assert.deepEqual(C.guessSettings(['en-US']), { dist: 'mi', vol: 'galUS', econ: 'mpgUS', currency: 'USD' });
  assert.deepEqual(C.guessSettings(['en-GB']), { dist: 'mi', vol: 'L', econ: 'mpgUK', currency: 'GBP' });
  assert.deepEqual(C.guessSettings(['fr-DZ', 'fr']), { dist: 'km', vol: 'L', econ: 'L/100km', currency: 'DZD' });
  assert.equal(C.guessSettings(['ar']).currency, 'DZD');
  assert.equal(C.guessSettings(['fr-FR']).currency, 'EUR');
  assert.equal(C.guessSettings([]).currency, 'EUR');
});

test('needsAttention counts reminders that are overdue or coming up', () => {
  const today = '2026-06-01';
  const s = C.sampleState(today, 'EUR');
  const id = s.vehicles[0].id;
  const want = C.remindersFor(s, id, today).filter((x) => ['overdue', 'soon'].includes(x.info.status) || x.info.likely).length;
  assert.equal(C.needsAttention(s, id, today), want);
  assert.ok(want > 0, 'the sample car has something coming up');
  assert.equal(C.needsAttention(C.emptyState(), 'nope', today), 0);
});
