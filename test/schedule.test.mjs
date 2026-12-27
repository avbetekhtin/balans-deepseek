import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientPath = path.resolve(here, '..', 'client.js');

let captured;
globalThis.window = { __ModuleLoader__: { load(definition) { captured = definition; } } };
await import(pathToFileURL(clientPath).href + '?t=' + Date.now());

const reactStub = {
  createElement() { return null; },
  useSyncExternalStore() {},
  useRef() {},
  Fragment: 'fragment',
};
const moduleExports = captured.factory((name) => {
  if (name === 'react') return reactStub;
  throw new Error('Unexpected client dependency: ' + name);
});
const T = moduleExports.__test;
const MINUTE = 60 * 1000;
const utc = (y, mo, d, h = 0, mi = 0, s = 0, ms = 0) => Date.UTC(y, mo - 1, d, h, mi, s, ms);

function assertPeak(ms, expected, label) {
  assert.equal(T.buildSchedule(ms).currentPeak, expected, label + ' @ ' + new Date(ms).toISOString());
}

test('weekday peak windows follow Beijing 09-12 and 14-18', () => {
  // Monday 2026-12-28, a regular Beijing workday.
  assertPeak(utc(2026, 12, 28, 0, 59, 59), false, 'just before 09:00 Beijing');
  assertPeak(utc(2026, 12, 28, 1, 0, 0), true, '09:00 Beijing');
  assertPeak(utc(2026, 12, 28, 3, 59, 59), true, '11:59:59 Beijing');
  assertPeak(utc(2026, 12, 28, 4, 0, 0), false, '12:00 Beijing');
  assertPeak(utc(2026, 12, 28, 5, 59, 59), false, '13:59:59 Beijing');
  assertPeak(utc(2026, 12, 28, 6, 0, 0), true, '14:00 Beijing');
  assertPeak(utc(2026, 12, 28, 9, 59, 59), true, '17:59:59 Beijing');
  assertPeak(utc(2026, 12, 28, 10, 0, 0), false, '18:00 Beijing');
});

test('weekends are off-peak all day, including make-up working weekends', () => {
  assertPeak(utc(2026, 12, 27, 2, 0, 0), false, 'Sunday 10:00 Beijing');
  assertPeak(utc(2026, 12, 26, 2, 0, 0), false, 'Saturday 10:00 Beijing');
  // 2027-02-14 is a make-up working Sunday for the Spring Festival; still weekend => off-peak.
  assertPeak(utc(2027, 2, 14, 2, 0, 0), false, 'make-up Sunday 10:00 Beijing');
});

test('Chinese public holidays are off-peak all day', () => {
  assert.equal(T.HOLIDAYS.has('2026-10-01'), true);
  assert.equal(T.HOLIDAYS.has('2027-10-07'), true);
  assert.equal(T.HOLIDAYS.has('2027-10-08'), false);
  assertPeak(utc(2026, 10, 1, 2, 0, 0), false, 'National Day Thursday 10:00 Beijing');
  assertPeak(utc(2026, 10, 8, 2, 0, 0), true, 'Thursday after National Day 10:00 Beijing');
  assertPeak(utc(2027, 1, 1, 2, 0, 0), false, 'New Year Friday 10:00 Beijing');
  assertPeak(utc(2027, 2, 8, 2, 0, 0), false, 'Spring Festival Monday 10:00 Beijing');
  assertPeak(utc(2027, 2, 15, 2, 0, 0), true, 'Monday after Spring Festival 10:00 Beijing');
  assertPeak(utc(2027, 6, 9, 2, 0, 0), false, 'Dragon Boat Wednesday 10:00 Beijing');
  assertPeak(utc(2027, 9, 15, 2, 0, 0), false, 'Mid-Autumn Wednesday 10:00 Beijing');
});

test('15-minute warning is active only immediately before peak starts', () => {
  let schedule = T.buildSchedule(utc(2026, 12, 28, 0, 44, 59));
  assert.equal(schedule.currentPeak, false);
  assert.equal(schedule.alertActive, false, '16m01s before peak');
  assert.equal(schedule.nextPeakStart, utc(2026, 12, 28, 1, 0, 0));

  schedule = T.buildSchedule(utc(2026, 12, 28, 0, 45, 0));
  assert.equal(schedule.alertActive, true, '15m00s before peak');
  assert.equal(schedule.currentPeak, false);

  schedule = T.buildSchedule(utc(2026, 12, 28, 0, 59, 59));
  assert.equal(schedule.alertActive, true, '1s before peak');

  schedule = T.buildSchedule(utc(2026, 12, 28, 1, 0, 0));
  assert.equal(schedule.alertActive, false, 'peak has started');
  assert.equal(schedule.currentPeak, true);

  // Second peak of the day: 06:00 UTC.
  assert.equal(T.buildSchedule(utc(2026, 12, 28, 5, 44, 59)).alertActive, false);
  assert.equal(T.buildSchedule(utc(2026, 12, 28, 5, 45, 0)).alertActive, true);
  assert.equal(T.buildSchedule(utc(2026, 12, 28, 5, 59, 59)).alertActive, true);
  assert.equal(T.buildSchedule(utc(2026, 12, 28, 6, 0, 0)).alertActive, false);
});

test('after Friday peak the next warning is Monday 00:45 UTC', () => {
  // 2026-12-25 is a Friday; 10:00 UTC is the end of the second peak window.
  let schedule = T.buildSchedule(utc(2026, 12, 25, 11, 0, 0));
  assert.equal(schedule.currentPeak, false);
  assert.equal(schedule.nextPeakStart, utc(2026, 12, 28, 1, 0, 0));
  assert.equal(schedule.currentEnd, schedule.nextPeakStart);
  assert.equal(schedule.alertActive, false);

  schedule = T.buildSchedule(utc(2026, 12, 28, 0, 44, 0));
  assert.equal(schedule.alertActive, false);
  schedule = T.buildSchedule(utc(2026, 12, 28, 0, 45, 0));
  assert.equal(schedule.alertActive, true);
});

test('a holiday keeps the next warning on the first regular weekday', () => {
  const schedule = T.buildSchedule(utc(2027, 1, 1, 0, 50, 0));
  assert.equal(schedule.currentPeak, false);
  assert.equal(schedule.nextPeakStart, utc(2027, 1, 4, 1, 0, 0));
  assert.equal(schedule.alertActive, false);
});

test('the 24-hour strip is contiguous and covers exactly one day', () => {
  for (const ms of [
    utc(2026, 12, 27, 20, 29, 51),
    utc(2026, 12, 28, 0, 50, 0),
    utc(2026, 12, 28, 1, 30, 0),
    utc(2027, 2, 8, 3, 0, 0),
  ]) {
    const schedule = T.buildSchedule(ms);
    assert.ok(schedule.timeline.length > 0);
    assert.equal(schedule.timeline[0].start, ms);
    assert.equal(schedule.timeline[schedule.timeline.length - 1].end, ms + 24 * 60 * MINUTE);
    let previousEnd = ms;
    let total = 0;
    for (const segment of schedule.timeline) {
      assert.equal(segment.start, previousEnd, 'gap at ' + new Date(ms).toISOString());
      assert.ok(segment.end > segment.start);
      previousEnd = segment.end;
      total += segment.width;
    }
    assert.ok(Math.abs(total - 100) < 1e-9);
  }
});

test('peak windows display converts the official UTC hours to the supplied clock', () => {
  const asUtc = (ms) => new Date(ms).toISOString().slice(11, 16);
  assert.equal(
    T.describePeakWindows(utc(2026, 12, 27, 20, 0, 0), asUtc),
    '01:00–04:00, 06:00–10:00'
  );
  const asKaliningrad = (ms) => new Date(ms + 2 * 60 * MINUTE).toISOString().slice(11, 16);
  assert.equal(
    T.describePeakWindows(utc(2026, 12, 27, 20, 0, 0), asKaliningrad),
    '03:00–06:00, 08:00–12:00'
  );
  // During a holiday week it skips to the next regular Beijing workday.
  assert.equal(
    T.describePeakWindows(utc(2027, 1, 1, 2, 0, 0), asUtc),
    '01:00–04:00, 06:00–10:00'
  );
  // After the first window ends, only the remaining window is listed.
  assert.equal(
    T.describePeakWindows(utc(2026, 12, 28, 4, 30, 0), asUtc),
    '06:00–10:00'
  );
  // At the end of the last window the summary moves to the next Beijing workday.
  assert.equal(
    T.describePeakWindows(utc(2026, 12, 28, 10, 0, 0), asUtc),
    '01:00–04:00, 06:00–10:00'
  );
});

test('balance formatting matches the account page style', () => {
  assert.equal(T.formatBalance('0', '¥'), '¥0.00');
  assert.equal(T.formatBalance('0.005', '¥'), '<¥0.01');
  assert.equal(T.formatBalance('1234.5', '¥'), '¥1,234.50');
  assert.equal(T.formatBalance('-0.2', '$'), '-$0.20');
  assert.equal(T.formatBalance('-0.001', '$'), '-$0.01');
  assert.equal(T.formatBalance('0.00', '¥'), '¥0.00');
  // The account API may return exponent or short decimal forms.
  assert.equal(T.formatBalance('0E-16', '¥'), '¥0.00');
  assert.equal(T.formatBalance('.5', '¥'), '¥0.50');
  assert.equal(T.formatBalance('1.', '¥'), '¥1.00');
  assert.equal(T.formatBalance('1e3', '¥'), '¥1,000.00');
  assert.equal(T.formatBalance('1.2345e2', '¥'), '¥123.45');
  assert.equal(T.formatBalance('-1e-3', '$'), '-$0.01');
  assert.equal(T.formatBalance('-1.239', '¥'), '-¥1.24');
  assert.equal(T.formatBalance('-0.015', '¥'), '-¥0.02');
  assert.equal(T.formatBalance('-0.005', '¥'), '-¥0.01');
});

test('clock formatting rounds up remaining time', () => {
  assert.equal(T.fmtClock(15 * MINUTE), '15:00');
  assert.equal(T.fmtClock(12 * MINUTE + 33.2 * 1000), '12:34');
  assert.equal(T.fmtClock(0), '0:00');
});

test('localization dictionaries expose the same keys and placeholders', () => {
  const locales = Object.keys(T.DICTS);
  assert.deepEqual(locales.sort(), ['en', 'ru', 'zh']);
  const expected = Object.keys(T.DICTS.en).sort();
  const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort().join(',');
  for (const locale of locales) {
    assert.deepEqual(Object.keys(T.DICTS[locale]).sort(), expected, locale);
    for (const [key, value] of Object.entries(T.DICTS[locale])) {
      assert.equal(typeof value, 'string');
      assert.equal(placeholders(value), placeholders(T.DICTS.en[key]), locale + '.' + key);
    }
  }
});

test('duration formatting uses localized unit templates', () => {
  const t = (key, params) => T.DICTS.ru[key].replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
  assert.equal(T.fmtDuration(14 * MINUTE + 59 * 1000, t), '14 мин 59 с');
  assert.equal(T.fmtDuration(3 * 60 * MINUTE + 7 * MINUTE, t), '3 ч 7 мин');
  assert.equal(T.fmtDuration(2 * 24 * 60 * MINUTE + 4 * 60 * MINUTE, t), '2 дн 4 ч');
  assert.equal(T.fmtDuration(0, t), '0 с');
});

test('legal holidays on weekdays from the two official notices are all present', () => {
  const expectedWeekdays = [
    '2026-01-01', '2026-01-02',
    '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20', '2026-02-23',
    '2026-04-06',
    '2026-05-01', '2026-05-04', '2026-05-05',
    '2026-06-19',
    '2026-09-25',
    '2026-10-01', '2026-10-02', '2026-10-05', '2026-10-06', '2026-10-07',
    '2027-01-01',
    '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12',
    '2027-04-05',
    '2027-05-03', '2027-05-04', '2027-05-05',
    '2027-06-09',
    '2027-09-15',
    '2027-10-01', '2027-10-04', '2027-10-05', '2027-10-06', '2027-10-07',
  ];
  for (const day of expectedWeekdays) assert.equal(T.HOLIDAYS.has(day), true, day);
});
