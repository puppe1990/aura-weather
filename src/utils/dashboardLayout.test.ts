import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_LAYOUT, nextSectionSize, parseDashboardLayout } from './dashboardLayout'

test('layout defaults when storage is empty or invalid', () => {
  assert.deepEqual(parseDashboardLayout(null), DEFAULT_LAYOUT)
  assert.deepEqual(parseDashboardLayout('not-json'), DEFAULT_LAYOUT)
  assert.deepEqual(parseDashboardLayout('[]'), DEFAULT_LAYOUT)
})

test('layout keeps valid order, appends missing sections and drops duplicates', () => {
  const layout = parseDashboardLayout(
    JSON.stringify({ order: ['radar', 'clock', 'radar', 'bogus'] }),
  )
  assert.deepEqual(layout.order, ['radar', 'clock', 'current', 'hourly', 'metrics', 'outlook'])
  assert.deepEqual(layout.sizes, DEFAULT_LAYOUT.sizes)
})

test('layout accepts sizes 1-3 and falls back for invalid values', () => {
  const layout = parseDashboardLayout(
    JSON.stringify({ sizes: { clock: 3, radar: 2, hourly: 9, metrics: 'x' } }),
  )
  assert.equal(layout.sizes.clock, 3)
  assert.equal(layout.sizes.radar, 2)
  assert.equal(layout.sizes.hourly, 1)
  assert.equal(layout.sizes.metrics, 1)
})

test('section sizes cycle 1 -> 2 -> 3 -> 1', () => {
  assert.equal(nextSectionSize(1), 2)
  assert.equal(nextSectionSize(2), 3)
  assert.equal(nextSectionSize(3), 1)
})
