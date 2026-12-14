import type {
  CitySearchResult,
  CityWeather,
  DailyOutlook,
  HourlyPoint,
  TemperatureUnit,
  WeatherCondition,
} from '../types/weather'

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32)
  }
  return Math.round(tempC)
}

export function formatTemp(tempC: number, unit: TemperatureUnit, includeUnit = false): string {
  const val = convertTemp(tempC, unit)
  return includeUnit ? `${val}°${unit}` : `${val}°`
}

export function convertWindSpeed(
  kmh: number,
  unit: TemperatureUnit,
): { value: number; label: string } {
  if (unit === 'F') {
    return { value: Math.round(kmh * 0.621371), label: 'mph' }
  }
  return { value: Math.round(kmh), label: 'km/h' }
}

export function formatGmtOffset(offsetMinutes: number): string {
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absMins = Math.abs(offsetMinutes)
  const hours = Math.floor(absMins / 60)
  const mins = absMins % 60
  if (mins === 0) {
    return `GMT ${sign}${hours}`
  }
  return `GMT ${sign}${hours}:${String(mins).padStart(2, '0')}`
}

export interface FormattedClock {
  time: string
  period: 'AM' | 'PM'
  gmtLabel: string
  dateLabel: string
  progress: number
}

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

export function getCityLocalTime(
  timezoneOffsetMinutes: number,
  nowMs: number = Date.now(),
  fixedOverride?: CityWeather['fixedClockDisplay'],
): FormattedClock {
  const gmtLabel = formatGmtOffset(timezoneOffsetMinutes)

  if (fixedOverride) {
    return {
      time: fixedOverride.time,
      period: fixedOverride.period,
      gmtLabel,
      dateLabel: fixedOverride.dateLabel,
      progress: fixedOverride.progress,
    }
  }

  const shifted = new Date(nowMs + timezoneOffsetMinutes * 60_000)
  const hours24 = shifted.getUTCHours()
  const minutes = shifted.getUTCMinutes()
  const period: 'AM' | 'PM' = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12

  const time = `${hours12}:${String(minutes).padStart(2, '0')}`
  const weekday = WEEKDAYS[shifted.getUTCDay()]
  const month = MONTHS[shifted.getUTCMonth()]
  const day = shifted.getUTCDate()
  const dateLabel = `${weekday}, ${month} ${day}`

  // 12-hour analog dial progress around the clock face
  const progress = ((hours24 % 12) + minutes / 60) / 12

  return {
    time,
    period,
    gmtLabel,
    dateLabel,
    progress,
  }
}

export function getAqiStatus(aqi: number): { label: string; tone: 'good' | 'moderate' | 'poor' } {
  if (aqi <= 50) return { label: 'Good', tone: 'good' }
  if (aqi <= 100) return { label: 'Moderate', tone: 'moderate' }
  return { label: 'Unhealthy', tone: 'poor' }
}

export function getUvStatus(uv: number): { label: string; tone: 'low' | 'moderate' | 'high' } {
  if (uv <= 2) return { label: 'Low', tone: 'low' }
  if (uv <= 5) return { label: 'Moderate', tone: 'moderate' }
  return { label: 'High', tone: 'high' }
}

export function paginateHourly(
  hourly: HourlyPoint[],
  startIndex: number,
  visibleCount: number,
): { items: HourlyPoint[]; clampedStart: number; maxStart: number } {
  if (hourly.length === 0 || visibleCount <= 0) {
    return { items: [], clampedStart: 0, maxStart: 0 }
  }
  const maxStart = Math.max(0, hourly.length - visibleCount)
  const clampedStart = Math.max(0, Math.min(startIndex, maxStart))
  return {
    items: hourly.slice(clampedStart, clampedStart + visibleCount),
    clampedStart,
    maxStart,
  }
}

export function searchLocalCities(query: string, cities: CityWeather[]): CitySearchResult[] {
  const trimmed = query.trim().toLowerCase()
  if (!trimmed) {
    return cities.map((c) => ({
      id: c.id,
      name: c.name,
      countryCode: c.countryCode,
      admin1: c.regionLabel,
      latitude: c.latitude,
      longitude: c.longitude,
      timezoneOffsetMinutes: c.timezoneOffsetMinutes,
    }))
  }

  return cities
    .filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed) ||
        c.countryCode.toLowerCase().includes(trimmed) ||
        c.regionLabel.toLowerCase().includes(trimmed),
    )
    .map((c) => ({
      id: c.id,
      name: c.name,
      countryCode: c.countryCode,
      admin1: c.regionLabel,
      latitude: c.latitude,
      longitude: c.longitude,
      timezoneOffsetMinutes: c.timezoneOffsetMinutes,
    }))
}

export function mapWmoCodeToCondition(
  code: number,
  isDay: boolean,
): { condition: WeatherCondition; text: string } {
  if (code === 0) {
    return isDay
      ? { condition: 'sunny', text: 'Sunny' }
      : { condition: 'clear-night', text: 'Clear Night' }
  }
  if (code === 1) {
    return isDay
      ? { condition: 'mostly-sunny', text: 'Mostly Sunny' }
      : { condition: 'partly-cloudy-night', text: 'Mostly Clear' }
  }
  if (code === 2) {
    return isDay
      ? { condition: 'partly-cloudy-day', text: 'Partly Cloudy' }
      : { condition: 'partly-cloudy-night', text: 'Partly Cloudy' }
  }
  if (code === 3 || code === 45 || code === 48) {
    return { condition: 'cloudy', text: code >= 45 ? 'Misty Clouds' : 'Overcast' }
  }
  if ((code >= 51 && code <= 57) || (code >= 80 && code <= 82)) {
    return isDay
      ? { condition: 'scattered-showers', text: 'Scattered Showers' }
      : { condition: 'light-rain-night', text: 'Light Rain Shower' }
  }
  if (code >= 61 && code <= 67) {
    return { condition: 'rainy', text: 'Rainy' }
  }
  if (code >= 95) {
    return { condition: 'thunderstorms', text: 'Thunderstorms' }
  }
  return isDay
    ? { condition: 'partly-cloudy-day', text: 'Partly Cloudy' }
    : { condition: 'partly-cloudy-night', text: 'Partly Cloudy' }
}

export function degreesToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8
  return dirs[idx]
}

export interface OpenMeteoRawPayload {
  utc_offset_seconds: number
  current: {
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    precipitation_probability?: number
    weather_code: number
    wind_speed_10m: number
    wind_direction_10m: number
    is_day: number
    uv_index?: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    precipitation_probability: number[]
    weather_code: number[]
    wind_speed_10m?: number[]
    relative_humidity_2m?: number[]
    is_day?: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max?: number[]
    wind_speed_10m_max?: number[]
    uv_index_max?: number[]
    sunrise?: string[]
    sunset?: string[]
  }
}

export function normalizeOpenMeteoResponse(
  city: CitySearchResult,
  payload: OpenMeteoRawPayload,
  aqiValue = 38,
): CityWeather {
  const offsetMinutes = Math.round((payload.utc_offset_seconds ?? 0) / 60)
  const currentMapped = mapWmoCodeToCondition(
    payload.current.weather_code,
    payload.current.is_day === 1,
  )

  const nowLocalIsoPrefix = new Date(Date.now() + offsetMinutes * 60_000).toISOString().slice(0, 13)
  let startIdx = payload.hourly.time.findIndex((t) => t.slice(0, 13) >= nowLocalIsoPrefix)
  if (startIdx < 0) startIdx = 0

  const hourly: HourlyPoint[] = payload.hourly.time
    .slice(startIdx, startIdx + 12)
    .map((iso, idx) => {
      const absIdx = startIdx + idx
      const hourNum = Number(iso.slice(11, 13))
      const period = hourNum >= 12 ? 'PM' : 'AM'
      const hour12 = hourNum % 12 === 0 ? 12 : hourNum % 12
      const isDay = payload.hourly.is_day
        ? payload.hourly.is_day[absIdx] === 1
        : hourNum >= 6 && hourNum < 18
      const mapped = mapWmoCodeToCondition(payload.hourly.weather_code[absIdx] ?? 0, isDay)

      return {
        timeLabel: `${hour12} ${period}`,
        tempC: Math.round(payload.hourly.temperature_2m[absIdx] ?? payload.current.temperature_2m),
        condition: mapped.condition,
        precipChance: Math.round(payload.hourly.precipitation_probability[absIdx] ?? 0),
        windKmh: Math.round(
          payload.hourly.wind_speed_10m?.[absIdx] ?? payload.current.wind_speed_10m,
        ),
        humidity: Math.round(
          payload.hourly.relative_humidity_2m?.[absIdx] ?? payload.current.relative_humidity_2m,
        ),
      }
    })

  const shortWeekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const shortMonths = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]

  const daily: DailyOutlook[] = payload.daily.time.slice(1, 7).map((dateStr, idx) => {
    const absIdx = idx + 1
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d))
    const dayLabel = `${shortWeekdays[dt.getUTCDay()]}, ${shortMonths[dt.getUTCMonth()]} ${dt.getUTCDate()}`
    const mapped = mapWmoCodeToCondition(payload.daily.weather_code[absIdx] ?? 1, true)
    const sunriseIso = payload.daily.sunrise?.[absIdx]
    const sunsetIso = payload.daily.sunset?.[absIdx]

    return {
      dayLabel,
      condition: mapped.condition,
      conditionText: mapped.text,
      highC: Math.round(payload.daily.temperature_2m_max[absIdx] ?? 24),
      lowC: Math.round(payload.daily.temperature_2m_min[absIdx] ?? 16),
      precipChance: Math.round(payload.daily.precipitation_probability_max?.[absIdx] ?? 15),
      windKmh: Math.round(payload.daily.wind_speed_10m_max?.[absIdx] ?? 14),
      uvMax: Math.round(payload.daily.uv_index_max?.[absIdx] ?? 5),
      sunrise: sunriseIso ? sunriseIso.slice(11, 16) : '05:45',
      sunset: sunsetIso ? sunsetIso.slice(11, 16) : '18:30',
    }
  })

  const currentPrecip = payload.current.precipitation_probability ?? hourly[0]?.precipChance ?? 15

  const summaryNote =
    currentPrecip >= 50
      ? `Precipitation likely over the next several hours (${currentPrecip}% chance)`
      : currentMapped.text === 'Sunny' || currentMapped.text === 'Clear Night'
        ? `Clear skies expected with calm conditions through the period`
        : `${currentMapped.text} conditions continuing with gentle ${degreesToCompass(payload.current.wind_direction_10m)} winds`

  const alerts =
    currentPrecip >= 60
      ? [
          {
            id: `${city.id}-rain-adv`,
            title: 'Precipitation Advisory',
            severity: 'advisory' as const,
            timeframe: 'Next 3 hours',
            description: `Elevated chance of showers (${currentPrecip}%) in ${city.name}.`,
          },
        ]
      : []

  return {
    id: city.id,
    name: city.name,
    countryCode: city.countryCode,
    regionLabel: city.admin1 || city.countryCode,
    latitude: city.latitude,
    longitude: city.longitude,
    timezoneOffsetMinutes: offsetMinutes,
    current: {
      tempC: Math.round(payload.current.temperature_2m),
      feelsLikeC: Math.round(payload.current.apparent_temperature),
      condition: currentMapped.condition,
      conditionText: currentMapped.text,
      summaryNote,
      humidity: Math.round(payload.current.relative_humidity_2m),
      windKmh: Math.round(payload.current.wind_speed_10m),
      windDirection: degreesToCompass(payload.current.wind_direction_10m),
      precipChance: Math.round(currentPrecip),
      airQuality: aqiValue,
      uvIndex: Math.round(payload.current.uv_index ?? 0),
    },
    hourly,
    daily,
    alerts,
    radarHotspots: [
      { x: 48, y: 42, radius: 18, intensity: Math.min(1, Math.max(0.25, currentPrecip / 100)) },
      { x: 64, y: 58, radius: 14, intensity: Math.min(0.9, Math.max(0.2, currentPrecip / 120)) },
      { x: 34, y: 66, radius: 11, intensity: 0.35 },
    ],
    isLiveFetched: true,
  }
}
