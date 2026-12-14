import test from 'node:test'
import assert from 'node:assert/strict'
import { parseStoredSelection } from './lastCity'

test('parses a stored city/neighborhood selection', () => {
  assert.deepEqual(
    parseStoredSelection(
      JSON.stringify({
        id: 'sao-paulo-bairro-mooca',
        name: 'Mooca',
        countryCode: 'BR',
        admin1: 'São Paulo',
        latitude: -23.56135,
        longitude: -46.59641,
        timezoneOffsetMinutes: -180,
        kind: 'bairro',
      }),
    ),
    {
      id: 'sao-paulo-bairro-mooca',
      name: 'Mooca',
      countryCode: 'BR',
      admin1: 'São Paulo',
      latitude: -23.56135,
      longitude: -46.59641,
      timezoneOffsetMinutes: -180,
      kind: 'bairro',
    },
  )
})

test('rejects incomplete or invalid selections and fills a missing id', () => {
  assert.equal(parseStoredSelection(null), null)
  assert.equal(parseStoredSelection('not-json'), null)
  assert.equal(parseStoredSelection('{}'), null)
  assert.equal(
    parseStoredSelection('{"name":"Mooca","countryCode":"BR","latitude":"x","longitude":-46.6}'),
    null,
  )
  assert.deepEqual(
    parseStoredSelection(
      '{"name":"Pinheiros","countryCode":"BR","latitude":-23.56,"longitude":-46.69}',
    ),
    {
      id: 'geo--23.5600--46.6900',
      name: 'Pinheiros',
      countryCode: 'BR',
      admin1: undefined,
      latitude: -23.56,
      longitude: -46.69,
      timezoneOffsetMinutes: undefined,
      kind: undefined,
    },
  )
})
