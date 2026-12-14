import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizePlaceName, searchSaoPauloNeighborhoods } from './neighborhoodSearch'

test('normalizes accents and case for place matching', () => {
  assert.equal(normalizePlaceName('  Tatuapé '), 'tatuape')
  assert.equal(normalizePlaceName('Água Branca'), 'agua branca')
})

test('searches São Paulo neighborhoods with accent-insensitive matching', () => {
  const tatuape = searchSaoPauloNeighborhoods('tatuape')
  assert.equal(tatuape[0]?.name, 'Tatuapé')
  assert.equal(tatuape[0]?.kind, 'bairro')
  assert.equal(tatuape[0]?.countryCode, 'BR')
  assert.equal(tatuape[0]?.admin1, 'São Paulo')

  const aguaBranca = searchSaoPauloNeighborhoods('agua branca')
  assert.ok(aguaBranca.some((item) => item.name === 'Água Branca'))

  assert.equal(searchSaoPauloNeighborhoods('m').length, 0)
  assert.equal(searchSaoPauloNeighborhoods('mooca')[0]?.name, 'Mooca')
})

test('prefix matches rank before substring matches', () => {
  const results = searchSaoPauloNeighborhoods('vila')
  assert.ok(results.length > 0)
  assert.ok(results.every((item) => normalizePlaceName(item.name).includes('vila')))
  assert.ok(normalizePlaceName(results[0].name).startsWith('vila'))
})
