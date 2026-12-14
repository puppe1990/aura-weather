import React, { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MotionConfig } from 'motion/react'
import { ClockDial } from './components/ClockDial'
import { Header } from './components/Header'
import { HourlyForecast } from './components/HourlyForecast'
import { LiveRadarMap } from './components/LiveRadarMap'
import { SevenDayOutlook } from './components/SevenDayOutlook'
import { HeroWeatherIllustration } from './components/WeatherIcons'
import { WeatherMetrics } from './components/WeatherMetrics'
import { PRESET_CITIES } from './data/cities'
import { fetchCityWeather, searchCities } from './services/weatherApi'
import type { CitySearchResult, CityWeather, TemperatureUnit } from './types/weather'
import {
  alignPresetForecastToNow,
  formatTemp,
  getCityLocalTime,
  type AppLanguage,
} from './utils/weatherLogic'

const STORAGE_UNIT_KEY = 'aura_weather_unit'
const STORAGE_SAVED_KEY = 'aura_weather_saved_cities'

const STARFIELD = [
  { x: '8%', y: '16%', size: 2, delay: '0s' },
  { x: '16%', y: '27%', size: 1.5, delay: '1.1s' },
  { x: '26%', y: '14%', size: 2, delay: '0.4s' },
  { x: '34%', y: '32%', size: 1.5, delay: '2.2s' },
  { x: '12%', y: '44%', size: 2, delay: '1.7s' },
  { x: '29%', y: '49%', size: 1.5, delay: '0.8s' },
  { x: '68%', y: '12%', size: 1.5, delay: '1.4s' },
  { x: '86%', y: '22%', size: 2, delay: '0.2s' },
]

export default function App() {
  const { t, i18n } = useTranslation()
  const language: AppLanguage = i18n.language === 'pt-BR' ? 'pt-BR' : 'en'

  const [unit, setUnit] = useState<TemperatureUnit>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_UNIT_KEY)
      return saved === 'F' ? 'F' : 'C'
    } catch {
      return 'C'
    }
  })

  const [savedCities, setSavedCities] = useState<CityWeather[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as CityWeather[]
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      }
    } catch {
      // ignore storage errors
    }
    return PRESET_CITIES.slice(0, 4)
  })

  const [selectedCity, setSelectedCity] = useState<CityWeather>(PRESET_CITIES[0])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<CitySearchResult[]>(() =>
    PRESET_CITIES.map((c) => ({
      id: c.id,
      name: c.name,
      countryCode: c.countryCode,
      admin1: c.regionLabel,
      latitude: c.latitude,
      longitude: c.longitude,
      timezoneOffsetMinutes: c.timezoneOffsetMinutes,
    })),
  )
  const [isSearching, setIsSearching] = useState(false)
  const [isLoadingCity, setIsLoadingCity] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const activeCity = useMemo(
    () =>
      selectedCity.isLiveFetched ? selectedCity : alignPresetForecastToNow(selectedCity, nowMs),
    [selectedCity, nowMs],
  )

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UNIT_KEY, unit)
    } catch {
      // ignore
    }
  }, [unit])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedCities))
    } catch {
      // ignore
    }
  }, [savedCities])

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setIsSearching(true)
      const results = await searchCities(searchQuery)
      if (!cancelled) {
        setSearchResults(results)
        setIsSearching(false)
      }
    }, 180)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [searchQuery])

  const handleSelectCity = async (result: CitySearchResult) => {
    setIsLoadingCity(true)
    setSearchQuery('')
    const weather = await fetchCityWeather(result)
    setSelectedCity(weather)
    setIsLoadingCity(false)
  }

  const isCurrentSaved = savedCities.some((c) => c.id === activeCity.id)

  const handleToggleSaveCurrent = () => {
    setSavedCities((prev) => {
      if (prev.some((c) => c.id === activeCity.id)) {
        return prev.length > 1 ? prev.filter((c) => c.id !== activeCity.id) : prev
      }
      return [activeCity, ...prev]
    })
  }

  const clock = useMemo(
    () => getCityLocalTime(activeCity.timezoneOffsetMinutes, nowMs, language),
    [activeCity.timezoneOffsetMinutes, nowMs, language],
  )

  const summaryText = activeCity.isLiveFetched
    ? activeCity.current.precipChance >= 50
      ? t('summary.livePrecip', { chance: activeCity.current.precipChance })
      : activeCity.current.condition === 'sunny' || activeCity.current.condition === 'clear-night'
        ? t('summary.liveClear')
        : t('summary.liveConditions', {
            condition: t(`conditions.${activeCity.current.condition}`),
            direction: activeCity.current.windDirection,
          })
    : t(`summary.${activeCity.current.summaryNote}`, {
        defaultValue: activeCity.current.summaryNote,
      })

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full relative overflow-x-hidden bg-[#0E1526] text-slate-100 flex items-center justify-center p-2.5 sm:p-5 lg:p-8 compact-landscape:p-1">
        {/* Outer Atmospheric Sky Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 28%, rgba(45, 70, 118, 0.55) 0%, rgba(14, 21, 38, 0) 55%), radial-gradient(circle at 92% 85%, rgba(164, 118, 102, 0.42) 0%, rgba(14, 21, 38, 0) 50%), linear-gradient(135deg, #131B2F 0%, #1C263E 52%, #2B2E43 100%)',
          }}
        />

        {/* Main Frosted Glass Dashboard Shell */}
        <main className="relative z-10 w-full max-w-[1280px] rounded-[20px] sm:rounded-[24px] compact-landscape:rounded-xl bg-[#18233A]/85 backdrop-blur-xl border border-white/14 shadow-[0_24px_70px_rgba(4,9,20,0.6)] overflow-hidden">
          {/* Subtle internal starfield & atmospheric dusk cloud layer */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {STARFIELD.map((star, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-white animate-twinkle"
                style={{
                  left: star.x,
                  top: star.y,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animationDelay: star.delay,
                }}
              />
            ))}
            <div
              className="absolute -left-20 top-24 w-[380px] h-[320px] rounded-full opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(96, 125, 175, 0.34) 0%, rgba(24, 35, 58, 0) 70%)',
              }}
            />
            <div
              className="absolute -right-20 -bottom-20 w-[380px] h-[340px] rounded-full opacity-40"
              style={{
                background:
                  'radial-gradient(circle, rgba(168, 126, 114, 0.34) 0%, rgba(24, 35, 58, 0) 70%)',
              }}
            />
          </div>

          {/* Top Bar */}
          <Header
            city={activeCity}
            clock={clock}
            unit={unit}
            onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            searchResults={searchResults}
            isSearching={isSearching}
            onSelectCity={handleSelectCity}
            savedCities={savedCities}
            onToggleSaveCurrent={handleToggleSaveCurrent}
            isCurrentSaved={isCurrentSaved}
          />

          {/* Dashboard Responsive Bento Grid: Mobile (1-col) -> Tablet (md 2-col split) -> Desktop (lg/xl 3-col) */}
          <div
            className={`relative z-10 grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)_335px] xl:grid-cols-[310px_minmax(0,1fr)_365px] compact-landscape:grid-cols-[minmax(140px,0.8fr)_minmax(0,1.7fr)_minmax(170px,1.05fr)] gap-5 sm:gap-6 compact-landscape:gap-2 p-4 sm:p-6 lg:p-7 compact-landscape:p-2 transition-opacity duration-200 ${
              isLoadingCity ? 'opacity-70' : 'opacity-100'
            }`}
          >
            {/* Left Hero Column (on tablet md: horizontal spotlight; on desktop lg: tall left column) */}
            <section
              aria-label="Current weather overview"
              className="flex flex-col md:flex-row lg:flex-col compact-landscape:flex-col compact-landscape:justify-center items-center justify-between gap-4 md:gap-6 lg:gap-0 compact-landscape:gap-2 py-1 lg:py-2 compact-landscape:py-0 lg:min-h-[430px] compact-landscape:min-h-0"
            >
              {/* Clock Dial */}
              <div className="flex justify-center shrink-0">
                <ClockDial clock={clock} />
              </div>

              {/* Volumetric Weather Illustration + Current Temperature */}
              <div className="flex flex-col items-center lg:items-stretch justify-between flex-1 w-full compact-landscape:flex-none compact-landscape:justify-start">
                <div className="w-full flex justify-center my-1 sm:my-3 lg:my-4 compact-landscape:hidden">
                  <HeroWeatherIllustration condition={activeCity.current.condition} />
                </div>

                <div className="w-full px-1 sm:px-3 text-center md:text-left compact-landscape:text-center">
                  <div className="flex items-center justify-center md:justify-start compact-landscape:justify-center gap-3.5 sm:gap-4 compact-landscape:gap-2">
                    <div
                      data-testid="hero-temp"
                      className="font-display text-[44px] sm:text-[52px] xl:text-[54px] compact-landscape:text-[30px] font-semibold tracking-tight text-white tabular-nums leading-none"
                    >
                      {formatTemp(activeCity.current.tempC, unit, true)}
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="text-[15px] sm:text-[17px] compact-landscape:text-[12px] font-medium text-white leading-snug">
                        {t(`conditions.${activeCity.current.condition}`)}
                      </div>
                      <div
                        data-testid="hero-feels-like"
                        className="text-xs sm:text-[13px] compact-landscape:text-[10px] text-slate-300/80 tabular-nums mt-0.5"
                      >
                        {t('app.feelsLike', {
                          temp: formatTemp(activeCity.current.feelsLikeC, unit, true),
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2.5 sm:mt-3 compact-landscape:mt-1 text-xs sm:text-[13px] compact-landscape:text-[10px] text-slate-300/80">
                    {summaryText}
                  </p>
                </div>
              </div>
            </section>

            {/* Center Column: Hourly Forecast + Weather Metrics */}
            <div className="flex flex-col justify-between gap-5 sm:gap-6 compact-landscape:gap-2">
              <HourlyForecast
                key={`hourly-${activeCity.id}`}
                hourly={activeCity.hourly}
                unit={unit}
              />
              <WeatherMetrics
                key={`metrics-${activeCity.id}`}
                current={activeCity.current}
                unit={unit}
              />
            </div>

            {/* Right Column: on tablet md sits side-by-side 2-col; on desktop lg stacks vertically */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 compact-landscape:grid-cols-1 gap-5 compact-landscape:gap-2 lg:justify-between">
              <SevenDayOutlook
                key={`daily-${activeCity.id}`}
                daily={activeCity.daily}
                unit={unit}
              />
              <LiveRadarMap city={activeCity} />
            </div>
          </div>
        </main>
      </div>
    </MotionConfig>
  )
}
