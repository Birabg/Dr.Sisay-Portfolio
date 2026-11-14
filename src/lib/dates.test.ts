// Run with: npm test   (Node's built-in test runner; Node strips the TS types)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  earliest,
  formatDuration,
  formatMonth,
  formatRange,
  fullYearsSince,
  monthsBetween,
  parseYearMonth,
} from './dates.ts'

const nov2026 = new Date(2026, 10, 14) // 14 Nov 2026

test('parseYearMonth', () => {
  assert.deepEqual(parseYearMonth('2024-04'), { year: 2024, month: 4 })
  assert.throws(() => parseYearMonth('2024-4'))
  assert.throws(() => parseYearMonth('2024-13'))
  assert.throws(() => parseYearMonth('April 2024'))
})

test('monthsBetween counts both the start and end month', () => {
  assert.equal(monthsBetween('2024-04', '2024-04'), 1)
  assert.equal(monthsBetween('2024-01', '2025-02'), 14)
  assert.equal(monthsBetween('2017-09', '2020-08'), 36)
  assert.equal(monthsBetween('2019-10', '2023-12'), 51)
  assert.equal(monthsBetween('2024-04', null, nov2026), 32)
  assert.equal(monthsBetween('2025-12', null, nov2026), 12)
  assert.equal(monthsBetween('2027-01', null, nov2026), 0) // future start
})

test('formatDuration', () => {
  assert.equal(formatDuration(1), '1 mo')
  assert.equal(formatDuration(11), '11 mos')
  assert.equal(formatDuration(12), '1 yr')
  assert.equal(formatDuration(13), '1 yr 1 mo')
  assert.equal(formatDuration(32), '2 yrs 8 mos')
  assert.equal(formatDuration(36), '3 yrs')
  assert.equal(formatDuration(0), '1 mo')
})

test('formatMonth', () => {
  assert.equal(formatMonth('2024-04'), 'Apr 2024')
  assert.equal(formatMonth('2025-12'), 'Dec 2025')
})

test('formatRange', () => {
  assert.equal(formatRange('2024-04', null, nov2026), 'Apr 2024 – Present · 2 yrs 8 mos')
  assert.equal(formatRange('2024-01', '2025-02', nov2026), 'Jan 2024 – Feb 2025 · 1 yr 2 mos')
  assert.equal(formatRange('2017-09', '2020-08', nov2026), 'Sep 2017 – Aug 2020 · 3 yrs')
  assert.equal(formatRange('2019-10', '2023-12', nov2026), 'Oct 2019 – Dec 2023 · 4 yrs 3 mos')
  assert.equal(formatRange('2025-12', null, nov2026, 'Now'), 'Dec 2025 – Now · 1 yr')
})

test('fullYearsSince and earliest', () => {
  assert.equal(fullYearsSince('2017-09', nov2026), 9)
  assert.equal(fullYearsSince('2017-12', new Date(2026, 10, 1)), 8)
  assert.equal(earliest(['2024-04', '2017-09', '2019-10']), '2017-09')
  assert.equal(earliest([]), undefined)
})
