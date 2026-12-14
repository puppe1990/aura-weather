import type { CitySearchResult } from '../types/weather'

export const LAST_CITY_STORAGE_KEY = 'aura_weather_last_city'

export function parseStoredSelection(raw: string | null): CitySearchResult | null {
  if (!raw) {
    return null
  }
  try {
    const parsed = JSON.parse(raw) as Partial<CitySearchResult>
    if (
      typeof parsed.name !== 'string' ||
      !parsed.name ||
      typeof parsed.countryCode !== 'string' ||
      typeof parsed.latitude !== 'number' ||
      typeof parsed.longitude !== 'number'
    ) {
      return null
    }
    return {
      id:
        typeof parsed.id === 'string' && parsed.id
          ? parsed.id
          : `geo-${parsed.latitude.toFixed(4)}-${parsed.longitude.toFixed(4)}`,
      name: parsed.name,
      countryCode: parsed.countryCode,
      admin1: typeof parsed.admin1 === 'string' ? parsed.admin1 : undefined,
      latitude: parsed.latitude,
      longitude: parsed.longitude,
      timezoneOffsetMinutes:
        typeof parsed.timezoneOffsetMinutes === 'number' ? parsed.timezoneOffsetMinutes : undefined,
      kind: parsed.kind === 'bairro' || parsed.kind === 'city' ? parsed.kind : undefined,
    }
  } catch {
    return null
  }
}

export function loadStoredSelection(): CitySearchResult | null {
  try {
    return parseStoredSelection(localStorage.getItem(LAST_CITY_STORAGE_KEY))
  } catch {
    return null
  }
}

export function storeSelectedCity(selection: CitySearchResult): void {
  try {
    localStorage.setItem(LAST_CITY_STORAGE_KEY, JSON.stringify(selection))
  } catch {
    // ignore storage errors
  }
}
