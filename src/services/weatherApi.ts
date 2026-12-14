import { PRESET_CITIES } from '../data/cities'
import type { CitySearchResult, CityWeather } from '../types/weather'
import {
  normalizeOpenMeteoResponse,
  searchLocalCities,
  type OpenMeteoRawPayload,
} from '../utils/weatherLogic'

const REQUEST_TIMEOUT_MS = 4500

export async function searchCities(query: string): Promise<CitySearchResult[]> {
  const localMatches = searchLocalCities(query, PRESET_CITIES)
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    return localMatches
  }

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3500)
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      trimmed,
    )}&count=6&language=en&format=json`
    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timer)

    if (!res.ok) {
      return localMatches
    }

    const data = (await res.json()) as {
      results?: Array<{
        id: number
        name: string
        country_code?: string
        admin1?: string
        latitude: number
        longitude: number
      }>
    }

    if (!data.results || data.results.length === 0) {
      return localMatches
    }

    const remoteResults: CitySearchResult[] = data.results.map((item) => ({
      id: `${item.name.toLowerCase().replace(/\s+/g, '-')}-${(item.country_code || 'xx').toLowerCase()}-${item.id}`,
      name: item.name,
      countryCode: (item.country_code || 'INTL').toUpperCase(),
      admin1: item.admin1,
      latitude: item.latitude,
      longitude: item.longitude,
    }))

    // Merge local presets that match first, avoiding duplicates by name+country
    const seen = new Set(localMatches.map((m) => `${m.name.toLowerCase()}|${m.countryCode}`))
    const merged = [...localMatches]
    for (const r of remoteResults) {
      const key = `${r.name.toLowerCase()}|${r.countryCode}`
      if (!seen.has(key)) {
        seen.add(key)
        merged.push(r)
      }
    }
    return merged.slice(0, 7)
  } catch {
    return localMatches
  }
}

export function cityToSearchResult(city: CityWeather): CitySearchResult {
  return {
    id: city.id,
    name: city.name,
    countryCode: city.countryCode,
    admin1: city.regionLabel,
    latitude: city.latitude,
    longitude: city.longitude,
    timezoneOffsetMinutes: city.timezoneOffsetMinutes,
  }
}

async function fetchJson<T>(url: string, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) {
      return null
    }
    return (await res.json()) as T
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

async function fetchAirQuality(latitude: number, longitude: number): Promise<number | null> {
  const data = await fetchJson<{ current?: { european_aqi?: number } }>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=european_aqi`,
  )
  return typeof data?.current?.european_aqi === 'number'
    ? Math.round(data.current.european_aqi)
    : null
}

async function fetchLiveWeather(selection: CitySearchResult): Promise<CityWeather | null> {
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${selection.latitude}&longitude=${selection.longitude}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,is_day,uv_index` +
    `&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,relative_humidity_2m,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`

  const [payload, aqi] = await Promise.all([
    fetchJson<OpenMeteoRawPayload>(forecastUrl),
    fetchAirQuality(selection.latitude, selection.longitude),
  ])

  if (!payload) {
    return null
  }

  return normalizeOpenMeteoResponse(selection, payload, aqi ?? 38)
}

export async function fetchCityWeather(selection: CitySearchResult): Promise<CityWeather> {
  const live = await fetchLiveWeather(selection)
  if (live) {
    return live
  }

  const preset = PRESET_CITIES.find(
    (c) =>
      c.id === selection.id ||
      (c.name.toLowerCase() === selection.name.toLowerCase() &&
        c.countryCode.toLowerCase() === selection.countryCode.toLowerCase()),
  )

  if (preset) {
    return preset
  }

  // Graceful deterministic fallback synthesized from coordinates if offline
  const baseTemp = Math.round(24 - Math.abs(selection.latitude) * 0.28)
  const fallback = PRESET_CITIES[1]
  return {
    ...fallback,
    id: selection.id,
    name: selection.name,
    countryCode: selection.countryCode,
    regionLabel: selection.admin1 || selection.countryCode,
    latitude: selection.latitude,
    longitude: selection.longitude,
    timezoneOffsetMinutes: Math.round(selection.longitude / 15) * 60,
    current: {
      ...fallback.current,
      tempC: baseTemp,
      feelsLikeC: baseTemp - 1,
    },
  }
}
