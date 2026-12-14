import test from 'node:test'
import assert from 'node:assert/strict'
import { parseReverseGeocode, type BigDataCloudResponse } from './reverseGeocode'

const moocaResponse: BigDataCloudResponse = {
  city: 'Região Metropolitana de São Paulo',
  locality: 'São Paulo',
  principalSubdivision: 'São Paulo',
  countryCode: 'BR',
  localityInfo: {
    administrative: [
      { order: 2, name: 'Brasil', description: 'país na América do Sul' },
      { order: 5, name: 'Região Sudeste do Brasil', description: 'Região do Brasil' },
      { order: 6, name: 'São Paulo', description: 'unidade federativa do Brasil' },
      { order: 11, name: 'São Paulo', description: 'cidade mais populosa do Brasil' },
      { order: 12, name: 'Mooca', description: 'distrito da cidade de São Paulo' },
    ],
  },
}

test('reverse geocode prefers the neighborhood/district name', () => {
  assert.deepEqual(parseReverseGeocode(moocaResponse), {
    name: 'Mooca',
    admin1: 'São Paulo',
    countryCode: 'BR',
  })
})

test('reverse geocode falls back to city/locality', () => {
  assert.deepEqual(
    parseReverseGeocode({
      locality: 'Lisboa',
      principalSubdivision: 'Lisboa',
      countryCode: 'PT',
    }),
    { name: 'Lisboa', admin1: 'Lisboa', countryCode: 'PT' },
  )
  assert.equal(parseReverseGeocode(null), null)
  assert.equal(parseReverseGeocode({}), null)
})
