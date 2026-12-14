import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { MotionConfig } from 'motion/react'
import { ClockDial } from './components/ClockDial'
import { Header } from './components/Header'
import { HourlyForecast } from './components/HourlyForecast'
import { LiveRadarMap } from './components/LiveRadarMap'
import { SevenDayOutlook } from './components/SevenDayOutlook'
import { SortableSection } from './components/SortableSection'
import { HeroWeatherIllustration } from './components/WeatherIcons'
import { WeatherMetrics } from './components/WeatherMetrics'
import { PRESET_CITIES } from './data/cities'
import { useScreenWakeLock } from './hooks/useScreenWakeLock'
import {
  cityToSearchResult,
  fetchCityWeather,
  reverseGeocodeLocation,
  searchCities,
  searchLocalPlaces,
} from './services/weatherApi'
import type { CitySearchResult, CityWeather, TemperatureUnit } from './types/weather'
import {
  DEFAULT_LAYOUT,
  nextSectionSize,
  parseDashboardLayout,
  type DashboardLayout,
} from './utils/dashboardLayout'
import { loadStoredSelection, storeSelectedCity } from './utils/lastCity'
import {
  parseFontScale,
  parseHiddenSections,
  type DashboardSection,
  type FontScale,
} from './utils/dashboardSections'
import {
  alignPresetForecastToNow,
  formatTemp,
  getCityLocalTime,
  type AppLanguage,
} from './utils/weatherLogic'

const STORAGE_UNIT_KEY = 'aura_weather_unit'
const STORAGE_SAVED_KEY = 'aura_weather_saved_cities'
const STORAGE_SECTIONS_KEY = 'aura_weather_hidden_sections'
const STORAGE_FONT_SCALE_KEY = 'aura_weather_font_scale'
const STORAGE_LAYOUT_KEY = 'aura_weather_layout'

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
  useScreenWakeLock()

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

  const [hiddenSections, setHiddenSections] = useState<DashboardSection[]>(() => {
    try {
      return parseHiddenSections(localStorage.getItem(STORAGE_SECTIONS_KEY))
    } catch {
      return []
    }
  })

  const [layout, setLayout] = useState<DashboardLayout>(() => {
    try {
      return parseDashboardLayout(localStorage.getItem(STORAGE_LAYOUT_KEY))
    } catch {
      return parseDashboardLayout(null)
    }
  })
  const [layoutEditing, setLayoutEditing] = useState(false)

  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      return parseFontScale(localStorage.getItem(STORAGE_FONT_SCALE_KEY))
    } catch {
      return 1
    }
  })

  const [selectedCity, setSelectedCity] = useState<CityWeather>(() => {
    const stored = loadStoredSelection()
    if (!stored) {
      return PRESET_CITIES[0]
    }
    const preset = PRESET_CITIES.find(
      (city) =>
        city.id === stored.id ||
        (city.name.toLowerCase() === stored.name.toLowerCase() &&
          city.countryCode === stored.countryCode),
    )
    if (preset) {
      return preset
    }
    const base = PRESET_CITIES[0]
    return {
      ...base,
      id: stored.id,
      name: stored.name,
      countryCode: stored.countryCode,
      regionLabel: stored.admin1 || stored.countryCode,
      latitude: stored.latitude,
      longitude: stored.longitude,
      timezoneOffsetMinutes: stored.timezoneOffsetMinutes ?? base.timezoneOffsetMinutes,
    }
  })
  const selectedCityRef = useRef(selectedCity)
  selectedCityRef.current = selectedCity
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
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [clockMs, setClockMs] = useState(() => Date.now())
  const [viewportHeight, setViewportHeight] = useState(() => window.innerHeight)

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
    const id = window.setInterval(() => setClockMs(Date.now()), 1_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onResize = () => setViewportHeight(window.innerHeight)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    let cancelled = false
    let pending: number | null = null

    const refresh = async () => {
      const current = selectedCityRef.current
      const weather = await fetchCityWeather(cityToSearchResult(current))
      if (!cancelled) {
        setSelectedCity((prev) => (prev.id === current.id ? weather : prev))
      }
    }

    const scheduleRefresh = () => {
      if (pending !== null) {
        return
      }
      pending = window.setTimeout(() => {
        pending = null
        void refresh()
      }, 1_000)
    }

    void refresh()
    const interval = window.setInterval(() => void refresh(), 5 * 60_000)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        scheduleRefresh()
      }
    }
    const onFocus = () => scheduleRefresh()
    const onOnline = () => scheduleRefresh()
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', onFocus)
    window.addEventListener('online', onOnline)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      if (pending !== null) {
        window.clearTimeout(pending)
      }
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('online', onOnline)
    }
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
    try {
      localStorage.setItem(STORAGE_SECTIONS_KEY, JSON.stringify(hiddenSections))
    } catch {
      // ignore
    }
  }, [hiddenSections])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LAYOUT_KEY, JSON.stringify(layout))
    } catch {
      // ignore
    }
  }, [layout])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FONT_SCALE_KEY, String(fontScale))
    } catch {
      // ignore
    }
  }, [fontScale])

  useEffect(() => {
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setIsSearching(true)
      // Show local presets/neighborhoods immediately, then merge remote results.
      if (!cancelled) {
        setSearchResults(searchLocalPlaces(searchQuery))
      }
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

  useEffect(() => {
    if (!locateError) {
      return
    }
    const id = window.setTimeout(() => setLocateError(false), 5_000)
    return () => window.clearTimeout(id)
  }, [locateError])

  const handleSelectCity = async (result: CitySearchResult) => {
    storeSelectedCity(result)
    setIsLoadingCity(true)
    setSearchQuery('')
    const weather = await fetchCityWeather(result)
    setSelectedCity(weather)
    setIsLoadingCity(false)
  }

  const handleUseMyLocation = async () => {
    if (locating) {
      return
    }
    if (!('geolocation' in navigator)) {
      setLocateError(true)
      return
    }

    setLocating(true)
    setLocateError(false)
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 10_000,
          maximumAge: 60_000,
        })
      })
      const { latitude, longitude } = position.coords
      const reverse = await reverseGeocodeLocation(latitude, longitude)
      await handleSelectCity({
        id: `geo-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
        name: reverse?.name ?? t('header.myLocation'),
        countryCode: reverse?.countryCode || 'GPS',
        admin1: reverse?.admin1,
        latitude,
        longitude,
      })
    } catch {
      setLocateError(true)
    } finally {
      setLocating(false)
    }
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

  const toggleSection = (section: DashboardSection) => {
    setHiddenSections((prev) =>
      prev.includes(section) ? prev.filter((item) => item !== section) : [...prev, section],
    )
  }

  const showAllSections = () => setHiddenSections([])

  const visibleOrder = layout.order.filter((section) => !hiddenSections.includes(section))
  // Dense spacing is only needed when the zoomed layout would not fit the viewport.
  const fontBoosted = fontScale > 1 && viewportHeight / fontScale <= 660

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const cycleSectionSize = (section: DashboardSection) => {
    setLayout((prev) => ({
      ...prev,
      sizes: { ...prev.sizes, [section]: nextSectionSize(prev.sizes[section]) },
    }))
  }

  const resetLayout = () => {
    setLayout({ order: [...DEFAULT_LAYOUT.order], sizes: { ...DEFAULT_LAYOUT.sizes } })
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) {
      return
    }
    setLayout((prev) => {
      const from = prev.order.indexOf(active.id as DashboardSection)
      const to = prev.order.indexOf(over.id as DashboardSection)
      if (from < 0 || to < 0) {
        return prev
      }
      return { ...prev, order: arrayMove(prev.order, from, to) }
    })
  }

  const clock = useMemo(
    () => getCityLocalTime(activeCity.timezoneOffsetMinutes, clockMs, language),
    [activeCity.timezoneOffsetMinutes, clockMs, language],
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

  const renderSection = (section: DashboardSection) => {
    switch (section) {
      case 'clock':
        return (
          <div className="flex h-full items-center justify-center">
            <ClockDial clock={clock} />
          </div>
        )
      case 'current':
        return (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            {!fontBoosted && (
              <div className="flex w-full justify-center compact-landscape:hidden">
                <HeroWeatherIllustration condition={activeCity.current.condition} />
              </div>
            )}
            <div className="flex items-center justify-center gap-3.5 compact-landscape:flex-col compact-landscape:gap-0.5">
              <div
                data-testid="hero-temp"
                className="font-display text-[44px] sm:text-[52px] xl:text-[54px] compact-landscape:text-[30px] font-semibold tracking-tight text-white tabular-nums leading-none"
              >
                {formatTemp(activeCity.current.tempC, unit, true)}
              </div>
              <div className="min-w-0">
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
            <p className="mt-1 text-xs sm:text-[13px] compact-landscape:text-[10px] text-slate-300/80">
              {summaryText}
            </p>
          </div>
        )
      case 'hourly':
        return (
          <HourlyForecast key={`hourly-${activeCity.id}`} hourly={activeCity.hourly} unit={unit} />
        )
      case 'metrics':
        return (
          <WeatherMetrics
            key={`metrics-${activeCity.id}`}
            current={activeCity.current}
            unit={unit}
          />
        )
      case 'outlook':
        return (
          <SevenDayOutlook
            key={`daily-${activeCity.id}`}
            daily={activeCity.daily}
            unit={unit}
            dense={fontBoosted}
          />
        )
      case 'radar':
        return <LiveRadarMap city={activeCity} />
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-screen w-full relative overflow-x-hidden bg-[#0E1526] text-slate-100 flex items-center justify-center compact-landscape:p-1 tiny-landscape:p-0.5 ${
          fontBoosted ? 'p-2 sm:p-3 lg:p-3' : 'p-2.5 sm:p-5 lg:p-8'
        }`}
      >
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
        <main
          style={{ zoom: fontScale }}
          className="relative z-10 w-full max-w-[1280px] rounded-[20px] sm:rounded-[24px] compact-landscape:rounded-xl bg-[#18233A]/85 backdrop-blur-xl border border-white/14 shadow-[0_24px_70px_rgba(4,9,20,0.6)] overflow-hidden"
        >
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
            hiddenSections={hiddenSections}
            onToggleSection={toggleSection}
            onShowAllSections={showAllSections}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onUseMyLocation={handleUseMyLocation}
            locating={locating}
            layoutEditing={layoutEditing}
            onToggleLayoutEditing={() => setLayoutEditing((v) => !v)}
            onResetLayout={resetLayout}
          />

          {/* Dashboard bento grid: drag to reorder, 1×/2×/3× to resize */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={visibleOrder} strategy={rectSortingStrategy}>
              <div
                className={`relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-flow-row-dense compact-landscape:grid-cols-3 compact-landscape:gap-1 compact-landscape:p-1 tiny-landscape:gap-0.5 tiny-landscape:p-0.5 transition-opacity duration-200 ${
                  fontBoosted ? 'gap-3 p-3 sm:p-3 lg:p-3' : 'gap-4 p-4 sm:gap-5 sm:p-5 lg:p-6'
                } ${isLoadingCity ? 'opacity-70' : 'opacity-100'}`}
              >
                {visibleOrder.map((section) => (
                  <SortableSection
                    key={section}
                    id={section}
                    size={layout.sizes[section]}
                    editing={layoutEditing}
                    dense={fontBoosted}
                    onCycleSize={cycleSectionSize}
                  >
                    {renderSection(section)}
                  </SortableSection>
                ))}

                {visibleOrder.length === 0 && (
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-6 text-center md:col-span-2 lg:col-span-3 compact-landscape:col-span-3">
                    <p className="text-sm text-slate-300">{t('app.allHidden')}</p>
                    <button
                      type="button"
                      onClick={showAllSections}
                      className="mt-3 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white"
                    >
                      {t('header.showAll')}
                    </button>
                  </div>
                )}
              </div>
            </SortableContext>
          </DndContext>
        </main>
        {layoutEditing && (
          <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-white/15 bg-[#161F34]/95 px-4 py-2 shadow-2xl backdrop-blur-xl">
            <span className="hidden sm:inline text-[11px] text-slate-300 whitespace-nowrap">
              {t('header.layoutHint')}
            </span>
            <button
              type="button"
              data-testid="layout-done"
              onClick={() => setLayoutEditing(false)}
              className="rounded-lg bg-sky-400/80 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-sky-300 whitespace-nowrap"
            >
              {t('header.doneEditing')}
            </button>
          </div>
        )}
        {locateError && (
          <div
            role="status"
            className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-red-400/30 bg-[#161F34]/95 px-4 py-2 text-xs text-red-200 shadow-xl"
          >
            {t('header.locationError')}
          </div>
        )}
      </div>
    </MotionConfig>
  )
}
