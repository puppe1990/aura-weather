import test from 'node:test'
import assert from 'node:assert/strict'
import { DASHBOARD_SECTIONS, parseFontScale, parseHiddenSections } from './dashboardSections'

test('hidden sections parse from storage and drop unknown values', () => {
  assert.deepEqual(parseHiddenSections(null), [])
  assert.deepEqual(parseHiddenSections('not-json'), [])
  assert.deepEqual(parseHiddenSections('{"clock":true}'), [])
  assert.deepEqual(parseHiddenSections('["clock","radar","bogus",7]'), ['clock', 'radar'])
  assert.deepEqual(parseHiddenSections(JSON.stringify(DASHBOARD_SECTIONS)), [...DASHBOARD_SECTIONS])
})

test('font scale parses only supported values', () => {
  assert.equal(parseFontScale(null), 1)
  assert.equal(parseFontScale('nope'), 1)
  assert.equal(parseFontScale('1.15'), 1.15)
  assert.equal(parseFontScale('1.3'), 1.3)
  assert.equal(parseFontScale('2'), 1)
})
