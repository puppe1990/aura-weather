import { SAO_PAULO_NEIGHBORHOODS } from '../data/saoPauloNeighborhoods'
import type { CitySearchResult } from '../types/weather'

export function normalizePlaceName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function searchSaoPauloNeighborhoods(query: string, limit = 5): CitySearchResult[] {
  const normalized = normalizePlaceName(query)
  if (normalized.length < 2) {
    return []
  }

  const startsWith = SAO_PAULO_NEIGHBORHOODS.filter((item) =>
    normalizePlaceName(item.name).startsWith(normalized),
  )
  const contains = SAO_PAULO_NEIGHBORHOODS.filter((item) => {
    const name = normalizePlaceName(item.name)
    return !name.startsWith(normalized) && name.includes(normalized)
  })

  return [...startsWith, ...contains].slice(0, limit).map((item) => ({
    id: `sao-paulo-bairro-${normalizePlaceName(item.name).replace(/\s+/g, '-')}`,
    name: item.name,
    countryCode: 'BR',
    admin1: 'São Paulo',
    latitude: item.latitude,
    longitude: item.longitude,
    timezoneOffsetMinutes: -180,
    kind: 'bairro' as const,
  }))
}
