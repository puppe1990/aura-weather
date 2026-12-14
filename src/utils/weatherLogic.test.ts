import test from 'node:test'
import assert from 'node:assert/strict'
import { PRESET_CITIES } from '../data/cities'
import {
  alignPresetForecastToNow,
  convertTemp,
  convertWindSpeed,
  degreesToCompass,
  formatGmtOffset,
  formatHourLabel,
  formatTemp,
  getAqiStatus,
  getCityLocalTime,
  getUvStatus,
  normalizeOpenMeteoResponse,
  paginateHourly,
  searchLocalCities,
  translateDayLabel,
} from './weatherLogic'

test('temperature conversions between Celsius and Fahrenheit', () => {
  assert.equal(convertTemp(21, 'C'), 21)
  assert.equal(convertTemp(21, 'F'), 70)
  assert.equal(convertTemp(0, 'F'), 32)
  assert.equal(formatTemp(21, 'C', true), '21°C')
  assert.equal(formatTemp(21, 'F', true), '70°F')
})

test('wind speed conversion scales km/h to mph when unit is F', () => {
  assert.deepEqual(convertWindSpeed(12, 'C'), { value: 12, label: 'km/h' })
  assert.deepEqual(convertWindSpeed(12, 'F'), { value: 7, label: 'mph' })
})

test('GMT offset and city local time formatting', () => {
  assert.equal(formatGmtOffset(-180), 'GMT -3')
  assert.equal(formatGmtOffset(0), 'GMT +0')
  assert.equal(formatGmtOffset(540), 'GMT +9')
  assert.equal(formatGmtOffset(330), 'GMT +5:30')

  // 2026-12-14T01:42:00Z shifted by -180m = 2026-12-13 10:42 PM
  const utcMs = Date.UTC(2026, 11, 14, 1, 42, 0)
  const clock = getCityLocalTime(-180, utcMs)
  assert.equal(clock.time, '10:42')
  assert.equal(clock.period, 'PM')
  assert.equal(clock.gmtLabel, 'GMT -3')
  assert.equal(clock.dateLabel, 'SUNDAY, DEC 13')
})

test('clock exposes zero-padded seconds', () => {
  const utcMs = Date.UTC(2026, 11, 14, 1, 42, 7)
  const clock = getCityLocalTime(0, utcMs)
  assert.equal(clock.time, '1:42')
  assert.equal(clock.time24, '01:42')
  assert.equal(clock.seconds, '07')
})

test('pt-BR day and hour labels', () => {
  assert.equal(translateDayLabel('Mon, Dec 14', 'pt-BR'), 'seg, 14 dez')
  assert.equal(translateDayLabel('Mon, Dec 14', 'en'), 'Mon, Dec 14')
  assert.equal(formatHourLabel('11 PM', 'pt-BR'), '23h')
  assert.equal(formatHourLabel('12 AM', 'pt-BR'), '0h')
  assert.equal(formatHourLabel('12 PM', 'pt-BR'), '12h')
  assert.equal(formatHourLabel('11 PM', 'en'), '11 PM')
})

test('pt-BR clock uses 24h time and translated date', () => {
  const utcMs = Date.UTC(2026, 11, 14, 1, 42, 0)
  const clock = getCityLocalTime(-180, utcMs, 'pt-BR')
  assert.equal(clock.time24, '22:42')
  assert.equal(clock.dateLabel, 'domingo, 13 dez')
})

test('preset forecast labels follow the city current hour and day', () => {
  const nowMs = Date.UTC(2026, 11, 14, 4, 5) // 01:05 in São Paulo
  const aligned = alignPresetForecastToNow(PRESET_CITIES[0], nowMs)

  assert.equal(aligned.hourly[0].timeLabel, '1 AM')
  assert.equal(aligned.hourly[5].timeLabel, '6 AM')
  assert.equal(aligned.daily[0].dayLabel, 'Mon, Dec 14')
  assert.equal(aligned.daily[5].dayLabel, 'Sat, Dec 19')
  assert.equal(PRESET_CITIES[0].hourly[0].timeLabel, '11 PM')
})

test('hourly forecast pagination clamps start index cleanly', () => {
  const spHourly = PRESET_CITIES[0].hourly
  const page1 = paginateHourly(spHourly, 0, 6)
  assert.equal(page1.items.length, 6)
  assert.equal(page1.items[0].timeLabel, '11 PM')
  assert.equal(page1.clampedStart, 0)

  const page2 = paginateHourly(spHourly, 4, 6)
  assert.equal(page2.items[0].timeLabel, '3 AM')

  const over = paginateHourly(spHourly, 999, 6)
  assert.equal(over.clampedStart, spHourly.length - 6)
})

test('AQI and UV status categorization', () => {
  assert.equal(getAqiStatus(42).label, 'Good')
  assert.equal(getAqiStatus(78).label, 'Moderate')
  assert.equal(getAqiStatus(135).label, 'Unhealthy')

  assert.equal(getUvStatus(0).label, 'Low')
  assert.equal(getUvStatus(4).label, 'Moderate')
  assert.equal(getUvStatus(8).label, 'High')
})

test('local city search matches name, country, and region', () => {
  const tokyoMatches = searchLocalCities('tokyo', PRESET_CITIES)
  assert.equal(tokyoMatches.length, 1)
  assert.equal(tokyoMatches[0].countryCode, 'JP')

  const brMatches = searchLocalCities('BR', PRESET_CITIES)
  assert.equal(brMatches.length, 2)
})

test('compass direction and Open-Meteo normalization', () => {
  assert.equal(degreesToCompass(135), 'SE')
  assert.equal(degreesToCompass(315), 'NW')

  const normalized = normalizeOpenMeteoResponse(
    {
      id: 'berlin-de',
      name: 'Berlin',
      countryCode: 'DE',
      latitude: 52.52,
      longitude: 13.4,
    },
    {
      utc_offset_seconds: 3600,
      current: {
        temperature_2m: 9.4,
        apparent_temperature: 7.1,
        relative_humidity_2m: 75,
        precipitation_probability: 40,
        weather_code: 2,
        wind_speed_10m: 15.2,
        wind_direction_10m: 270,
        is_day: 1,
        uv_index: 2,
      },
      hourly: {
        time: ['2026-12-13T12:00', '2026-12-13T13:00'],
        temperature_2m: [9, 10],
        precipitation_probability: [40, 30],
        weather_code: [2, 1],
      },
      daily: {
        time: ['2026-12-13', '2026-12-14'],
        weather_code: [2, 61],
        temperature_2m_max: [10, 8],
        temperature_2m_min: [4, 2],
      },
    },
  )

  assert.equal(normalized.name, 'Berlin')
  assert.equal(normalized.current.tempC, 9)
  assert.equal(normalized.current.windDirection, 'W')
  assert.equal(normalized.daily.length, 2)
  assert.equal(normalized.daily[0].conditionText, 'Partly Cloudy')
  assert.equal(normalized.daily[1].conditionText, 'Rainy')
})

test('rain codes without measurable precipitation describe the sky, not rain', () => {
  const city = { id: 'test-br', name: 'Test', countryCode: 'BR', latitude: 0, longitude: 0 }
  const base = {
    utc_offset_seconds: 0,
    current: {
      temperature_2m: 24,
      apparent_temperature: 25,
      relative_humidity_2m: 70,
      precipitation_probability: 20,
      precipitation: 0.03,
      cloud_cover: 81,
      weather_code: 51,
      wind_speed_10m: 10,
      wind_direction_10m: 180,
      is_day: 1,
      uv_index: 5,
    },
    hourly: {
      time: ['2026-12-14T13:00'],
      temperature_2m: [24],
      precipitation_probability: [20],
      weather_code: [51],
    },
    daily: {
      time: ['2026-12-14'],
      weather_code: [51],
      temperature_2m_max: [28],
      temperature_2m_min: [19],
    },
  }

  const dry = normalizeOpenMeteoResponse(city, base)
  assert.equal(dry.current.condition, 'cloudy')
  assert.equal(dry.current.conditionText, 'Overcast')

  const raining = normalizeOpenMeteoResponse(city, {
    ...base,
    current: { ...base.current, precipitation: 0.5 },
  })
  assert.equal(raining.current.condition, 'drizzle')
})
