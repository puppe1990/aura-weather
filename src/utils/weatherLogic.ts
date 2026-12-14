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
  time24: string
  seconds: string
  period: 'AM' | 'PM'
  gmtLabel: string
  dateLabel: string
  progress: number
}

export type AppLanguage = 'en' | 'pt-BR'

const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

const PT_WEEKDAYS: Record<string, string> = {
  SUNDAY: 'domingo',
  MONDAY: 'segunda',
  TUESDAY: 'terça',
  WEDNESDAY: 'quarta',
  THURSDAY: 'quinta',
  FRIDAY: 'sexta',
  SATURDAY: 'sábado',
}

const PT_MONTHS: Record<string, string> = {
  JAN: 'jan',
  FEB: 'fev',
  MAR: 'mar',
  APR: 'abr',
  MAY: 'mai',
  JUN: 'jun',
  JUL: 'jul',
  AUG: 'ago',
  SEP: 'set',
  OCT: 'out',
  NOV: 'nov',
  DEC: 'dez',
}

const PT_WEEKDAYS_SHORT: Record<string, string> = {
  SUN: 'dom',
  MON: 'seg',
  TUE: 'ter',
  WED: 'qua',
  THU: 'qui',
  FRI: 'sex',
  SAT: 'sáb',
}

export function translateDayLabel(dayLabel: string, language: AppLanguage): string {
  if (language === 'en') {
    return dayLabel
  }
  const match = /^(\w+), (\w+) (\d+)$/.exec(dayLabel)
  if (!match) {
    return dayLabel
  }
  const [, weekday, month, day] = match
  return `${PT_WEEKDAYS_SHORT[weekday.toUpperCase()] ?? weekday}, ${day} ${PT_MONTHS[month.toUpperCase()] ?? month}`
}

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const SHORT_MONTHS = [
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

export function formatHourFrom24(hour24: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12
  return `${hour12} ${period}`
}

export function formatDayLabel(date: Date): string {
  return `${SHORT_WEEKDAYS[date.getUTCDay()]}, ${SHORT_MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`
}

// Preset cities carry fixed hourly/day labels; rebase them on the city's real
// local hour and date so the dashboard never shows a stale clock.
export function alignPresetForecastToNow(
  city: CityWeather,
  nowMs: number = Date.now(),
): CityWeather {
  const shifted = new Date(nowMs + city.timezoneOffsetMinutes * 60_000)
  const baseHour = shifted.getUTCHours()
  const baseDayMs = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate())

  return {
    ...city,
    hourly: city.hourly.map((point, idx) => ({
      ...point,
      timeLabel: formatHourFrom24((baseHour + idx) % 24),
    })),
    daily: city.daily.map((day, idx) => ({
      ...day,
      dayLabel: formatDayLabel(new Date(baseDayMs + idx * 86_400_000)),
    })),
  }
}

export function formatHourLabel(timeLabel: string, language: AppLanguage): string {
  if (language === 'en') {
    return timeLabel
  }
  const match = /^(\d{1,2}) (AM|PM)$/.exec(timeLabel)
  if (!match) {
    return timeLabel
  }
  let hours = Number(match[1]) % 12
  if (match[2] === 'PM') {
    hours += 12
  }
  return `${hours}h`
}

export function getCityLocalTime(
  timezoneOffsetMinutes: number,
  nowMs: number = Date.now(),
  language: AppLanguage = 'en',
): FormattedClock {
  const gmtLabel = formatGmtOffset(timezoneOffsetMinutes)

  const shifted = new Date(nowMs + timezoneOffsetMinutes * 60_000)
  const hours24 = shifted.getUTCHours()
  const minutes = shifted.getUTCMinutes()
  const seconds = shifted.getUTCSeconds()
  const period: 'AM' | 'PM' = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12

  const time = `${hours12}:${String(minutes).padStart(2, '0')}`
  const time24 = `${String(hours24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  const day = shifted.getUTCDate()
  const dateLabel =
    language === 'pt-BR'
      ? `${PT_WEEKDAYS[WEEKDAYS[shifted.getUTCDay()]]}, ${day} ${PT_MONTHS[MONTHS[shifted.getUTCMonth()]]}`
      : `${WEEKDAYS[shifted.getUTCDay()]}, ${MONTHS[shifted.getUTCMonth()]} ${day}`

  // Analog dial progress around the clock face (hours, minutes and seconds)
  const progress = ((hours24 % 12) + minutes / 60 + seconds / 3600) / 12

  return {
    time,
    time24,
    seconds: String(seconds).padStart(2, '0'),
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
  if (code >= 51 && code <= 57) {
    return { condition: 'drizzle', text: 'Drizzle' }
  }
  if (code >= 80 && code <= 82) {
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
    time?: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    precipitation_probability?: number
    precipitation?: number
    cloud_cover?: number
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

function conditionFromCloudCover(
  cloudCover: number | undefined,
  isDay: boolean,
): { condition: WeatherCondition; text: string } {
  const cover = cloudCover ?? 50
  if (cover >= 80) {
    return { condition: 'cloudy', text: 'Overcast' }
  }
  if (cover >= 40) {
    return isDay
      ? { condition: 'partly-cloudy-day', text: 'Partly Cloudy' }
      : { condition: 'partly-cloudy-night', text: 'Partly Cloudy' }
  }
  return isDay
    ? { condition: 'mostly-sunny', text: 'Mostly Sunny' }
    : { condition: 'clear-night', text: 'Clear Night' }
}

function isPrecipitationCode(code: number): boolean {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 86) || code >= 95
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
  // A rain/drizzle weather code with no measurable precipitation in the point is
  // just the model's sky state; describe the sky instead of claiming it rains now.
  const hasRainNow = (payload.current.precipitation ?? 0) >= 0.1
  const currentCondition =
    isPrecipitationCode(payload.current.weather_code) && !hasRainNow
      ? conditionFromCloudCover(payload.current.cloud_cover, payload.current.is_day === 1)
      : currentMapped

  // Anchor the hourly window on the provider's own "now" when available; this
  // keeps the forecast consistent even if the device clock is skewed.
  const currentLocalIsoPrefix = (
    payload.current.time ?? new Date(Date.now() + offsetMinutes * 60_000).toISOString()
  ).slice(0, 13)
  let startIdx = payload.hourly.time.findIndex((t) => t.slice(0, 13) >= currentLocalIsoPrefix)
  if (startIdx < 0) startIdx = 0

  const hourly: HourlyPoint[] = payload.hourly.time
    .slice(startIdx, startIdx + 12)
    .map((iso, idx) => {
      const absIdx = startIdx + idx
      const hourNum = Number(iso.slice(11, 13))
      const isDay = payload.hourly.is_day
        ? payload.hourly.is_day[absIdx] === 1
        : hourNum >= 6 && hourNum < 18
      const mapped = mapWmoCodeToCondition(payload.hourly.weather_code[absIdx] ?? 0, isDay)

      return {
        timeLabel: formatHourFrom24(hourNum),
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

  const daily: DailyOutlook[] = payload.daily.time.slice(0, 7).map((dateStr, idx) => {
    const absIdx = idx
    const [y, m, d] = dateStr.split('-').map(Number)
    const dt = new Date(Date.UTC(y, m - 1, d))
    const dayLabel = formatDayLabel(dt)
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

  const isClearNow =
    currentCondition.condition === 'sunny' ||
    currentCondition.condition === 'mostly-sunny' ||
    currentCondition.condition === 'clear-night'

  const summaryNote =
    currentPrecip >= 50
      ? `Precipitation likely over the next several hours (${currentPrecip}% chance)`
      : isClearNow
        ? `Clear skies expected with calm conditions through the period`
        : `${currentCondition.text} conditions continuing with gentle ${degreesToCompass(payload.current.wind_direction_10m)} winds`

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
      condition: currentCondition.condition,
      conditionText: currentCondition.text,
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
