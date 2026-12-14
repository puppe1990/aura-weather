import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Bell,
  Check,
  GripVertical,
  Loader2,
  LocateFixed,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react'
import type { CitySearchResult, CityWeather, TemperatureUnit } from '../types/weather'
import {
  DASHBOARD_SECTIONS,
  FONT_SCALES,
  type DashboardSection,
  type FontScale,
} from '../utils/dashboardSections'
import type { FormattedClock } from '../utils/weatherLogic'
import { formatTemp } from '../utils/weatherLogic'
import { AuraBrandOrb } from './WeatherIcons'

interface HeaderProps {
  city: CityWeather
  clock: FormattedClock
  unit: TemperatureUnit
  onToggleUnit: () => void
  searchQuery: string
  onSearchQueryChange: (value: string) => void
  searchResults: CitySearchResult[]
  isSearching: boolean
  onSelectCity: (result: CitySearchResult) => void
  savedCities: CityWeather[]
  onToggleSaveCurrent: () => void
  isCurrentSaved: boolean
  hiddenSections: DashboardSection[]
  onToggleSection: (section: DashboardSection) => void
  onShowAllSections: () => void
  fontScale: FontScale
  onChangeFontScale: (scale: FontScale) => void
  onUseMyLocation: () => void
  locating: boolean
  layoutEditing: boolean
  onToggleLayoutEditing: () => void
  onResetLayout: () => void
}

const FONT_SCALE_LABEL_KEYS: Record<FontScale, string> = {
  1: 'header.fontSizes.normal',
  1.15: 'header.fontSizes.large',
  1.3: 'header.fontSizes.larger',
}

export function Header({
  city,
  clock,
  unit,
  onToggleUnit,
  searchQuery,
  onSearchQueryChange,
  searchResults,
  isSearching,
  onSelectCity,
  savedCities,
  onToggleSaveCurrent,
  isCurrentSaved,
  hiddenSections,
  onToggleSection,
  onShowAllSections,
  fontScale,
  onChangeFontScale,
  onUseMyLocation,
  locating,
  layoutEditing,
  onToggleLayoutEditing,
  onResetLayout,
}: HeaderProps) {
  const { t, i18n } = useTranslation()
  const language = i18n.language === 'pt-BR' ? 'pt-BR' : 'en'
  const [searchOpen, setSearchOpen] = useState(false)
  const [alertsOpen, setAlertsOpen] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)

  const searchWrapRef = useRef<HTMLDivElement>(null)
  const alertsWrapRef = useRef<HTMLDivElement>(null)
  const savedWrapRef = useRef<HTMLDivElement>(null)
  const customizeWrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (searchWrapRef.current && !searchWrapRef.current.contains(target)) {
        setSearchOpen(false)
      }
      if (alertsWrapRef.current && !alertsWrapRef.current.contains(target)) {
        setAlertsOpen(false)
      }
      if (savedWrapRef.current && !savedWrapRef.current.contains(target)) {
        setSavedOpen(false)
      }
      if (customizeWrapRef.current && !customizeWrapRef.current.contains(target)) {
        setCustomizeOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchResults.length > 0) {
      e.preventDefault()
      onSelectCity(searchResults[0])
      setSearchOpen(false)
    } else if (e.key === 'Escape') {
      setSearchOpen(false)
    }
  }

  return (
    <header
      className={`relative z-30 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between compact-landscape:flex-row compact-landscape:items-center compact-landscape:justify-between compact-landscape:gap-2 px-4 sm:px-7 compact-landscape:px-3 compact-landscape:py-1.5 ${
        fontScale > 1 ? 'py-1.5 sm:py-2' : 'py-3.5 sm:py-4'
      } border-b border-white/10`}
    >
      {/* Brand + Active Location & Date */}
      <div className="flex items-center gap-3 min-w-0">
        <AuraBrandOrb className="w-8 h-8 compact-landscape:w-6 compact-landscape:h-6 shrink-0" />
        <div className="min-w-0">
          <div className="font-display text-sm sm:text-[15px] compact-landscape:text-[12px] font-semibold tracking-[0.08em] text-white uppercase whitespace-nowrap">
            AURA WEATHER
          </div>
          <div
            data-testid="active-location"
            className="flex items-center gap-1.5 text-[11px] compact-landscape:text-[9px] font-medium tracking-[0.06em] text-slate-300/80 uppercase truncate tiny-landscape:hidden"
          >
            <MapPin className="w-3 h-3 text-slate-300/80 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {city.name.toUpperCase()}, {city.countryCode} · {clock.dateLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Right controls: Search + Alerts + Saved Locations + Unit Toggle */}
      <div className="flex items-center gap-2 sm:gap-3 compact-landscape:gap-1.5 shrink-0">
        {/* City Search Input & Dropdown */}
        <div ref={searchWrapRef} className="relative flex-1 sm:flex-initial min-w-0">
          <div className="relative flex items-center">
            <Search
              className="w-3.5 h-3.5 compact-landscape:w-3 compact-landscape:h-3 text-slate-400 absolute left-3 compact-landscape:left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                onSearchQueryChange(e.target.value)
                setSearchOpen(true)
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder={t('header.searchPlaceholder')}
              aria-label={t('header.searchAria')}
              className="w-full sm:w-[215px] compact-landscape:w-[120px] h-10 sm:h-9 compact-landscape:h-7 pl-8.5 pr-7 compact-landscape:pl-7 compact-landscape:pr-6 rounded-lg bg-white/[0.06] hover:bg-white/[0.09] focus:bg-white/[0.11] border border-white/12 focus:border-sky-300/40 text-xs compact-landscape:text-[10px] text-slate-100 placeholder:text-slate-400 outline-none transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label={t('header.clearSearch')}
                onClick={() => {
                  onSearchQueryChange('')
                  setSearchOpen(true)
                }}
                className="absolute right-2 text-slate-400 hover:text-slate-200 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                aria-label={t('header.useMyLocation')}
                onClick={() => {
                  setSearchOpen(false)
                  onUseMyLocation()
                }}
                disabled={locating}
                className="absolute right-2 text-slate-400 hover:text-slate-200 p-0.5 disabled:opacity-50"
              >
                {locating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          {searchOpen && (
            <div
              role="listbox"
              aria-label="City search results"
              className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-[calc(100vw-2.75rem)] max-w-[320px] sm:w-[268px] rounded-xl bg-[#161F34]/95 backdrop-blur-xl border border-white/14 shadow-2xl overflow-hidden z-40"
            >
              <div className="px-3 py-2 border-b border-white/8 text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase flex items-center justify-between">
                <span>
                  {searchQuery.trim() ? t('header.matchingLocations') : t('header.featuredCities')}
                </span>
                {isSearching && <span className="text-sky-300">{t('header.searching')}</span>}
              </div>
              {searchResults.length === 0 ? (
                <div className="px-3.5 py-4 text-xs text-slate-400 text-center">
                  {t('header.noMatches', { query: searchQuery })}
                </div>
              ) : (
                <ul className="max-h-60 overflow-y-auto aura-scroll py-1">
                  {searchResults.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCity(item)
                          setSearchOpen(false)
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2.5 sm:py-2 text-left text-xs text-slate-200 hover:bg-white/10 transition-colors"
                      >
                        <span className="truncate font-medium flex items-center gap-1.5">
                          {item.name}, {item.countryCode}
                          {item.kind === 'bairro' && (
                            <span className="shrink-0 rounded border border-sky-300/30 px-1 py-0.5 text-[9px] font-medium uppercase tracking-wide text-sky-300/80">
                              {t('header.neighborhood')}
                            </span>
                          )}
                        </span>
                        {item.admin1 && (
                          <span className="text-[11px] text-slate-400 truncate ml-2 max-w-[100px]">
                            {item.admin1}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Weather Alerts Popover */}
        <div ref={alertsWrapRef} className="relative">
          <button
            type="button"
            aria-label={t('header.alertsAria')}
            aria-expanded={alertsOpen}
            onClick={() => {
              setAlertsOpen((v) => !v)
              setSavedOpen(false)
              setCustomizeOpen(false)
            }}
            className="relative flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 compact-landscape:w-7 compact-landscape:h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition-colors"
          >
            <Bell className="w-4 h-4 compact-landscape:w-3.5 compact-landscape:h-3.5" />
            {city.alerts.length > 0 && (
              <span className="sr-only">{t('header.alertsCount', { n: city.alerts.length })}</span>
            )}
          </button>

          {alertsOpen && (
            <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[120px] sm:top-auto sm:mt-2 sm:w-[285px] rounded-xl bg-[#161F34]/95 backdrop-blur-xl border border-white/14 shadow-2xl p-3.5 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-xs font-semibold tracking-wide text-white uppercase">
                  {t('header.advisories')}
                </h3>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {t('header.activeCount', { n: city.alerts.length })}
                </span>
              </div>
              {city.alerts.length === 0 ? (
                <p className="py-4 text-xs text-slate-400 text-center">
                  {t('header.noAdvisories', { city: city.name })}
                </p>
              ) : (
                <div className="mt-2.5 space-y-2.5">
                  {city.alerts.map((alert) => {
                    const generated = alert.id.endsWith('-rain-adv')
                    const title = generated
                      ? t('alerts.rainAdv.title')
                      : t(`alerts.${alert.id}.title`, { defaultValue: alert.title })
                    const timeframe = generated
                      ? t('alerts.rainAdv.timeframe')
                      : t(`alerts.${alert.id}.timeframe`, { defaultValue: alert.timeframe })
                    const description = generated
                      ? t('alerts.rainAdv.description', {
                          chance: city.current.precipChance,
                          city: city.name,
                        })
                      : t(`alerts.${alert.id}.description`, { defaultValue: alert.description })
                    return (
                      <div
                        key={alert.id}
                        className="rounded-lg bg-white/[0.05] border border-white/10 p-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-amber-200">{title}</span>
                          <span className="text-[10px] text-slate-400 uppercase">
                            {t(`severity.${alert.severity}`)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{timeframe}</div>
                        <p className="mt-1 text-xs text-slate-200/90 leading-relaxed">
                          {description}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Saved Locations / Profile Switcher */}
        <div ref={savedWrapRef} className="relative">
          <button
            type="button"
            aria-label={t('header.savedAria')}
            aria-expanded={savedOpen}
            onClick={() => {
              setSavedOpen((v) => !v)
              setAlertsOpen(false)
              setCustomizeOpen(false)
            }}
            className="flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 compact-landscape:w-7 compact-landscape:h-7 rounded-full bg-slate-200/90 hover:bg-white text-slate-800 border border-white/25 transition-colors overflow-hidden"
          >
            <User className="w-4.5 h-4.5 compact-landscape:w-3.5 compact-landscape:h-3.5" />
          </button>

          {savedOpen && (
            <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[120px] sm:top-auto sm:mt-2 sm:w-[265px] rounded-xl bg-[#161F34]/95 backdrop-blur-xl border border-white/14 shadow-2xl p-3.5 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-xs font-semibold tracking-wide text-white uppercase">
                  {t('header.savedLocations')}
                </h3>
                <button
                  type="button"
                  onClick={onToggleSaveCurrent}
                  className="flex items-center gap-1 text-[11px] font-medium text-sky-300 hover:text-sky-200"
                >
                  {isCurrentSaved ? (
                    <>
                      <Check className="w-3 h-3" /> {t('header.saved')}
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" /> {t('header.pinCity', { city: city.name })}
                    </>
                  )}
                </button>
              </div>
              <ul className="mt-2 space-y-1 max-h-56 overflow-y-auto aura-scroll">
                {savedCities.map((saved) => {
                  const isActive = saved.id === city.id
                  return (
                    <li key={saved.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCity({
                            id: saved.id,
                            name: saved.name,
                            countryCode: saved.countryCode,
                            admin1: saved.regionLabel,
                            latitude: saved.latitude,
                            longitude: saved.longitude,
                            timezoneOffsetMinutes: saved.timezoneOffsetMinutes,
                          })
                          setSavedOpen(false)
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2.5 sm:py-2 rounded-lg text-xs transition-colors ${
                          isActive
                            ? 'bg-white/12 text-white font-medium'
                            : 'text-slate-300 hover:bg-white/[0.06]'
                        }`}
                      >
                        <span className="truncate">
                          {saved.name}, {saved.countryCode}
                        </span>
                        <span className="tabular-nums text-slate-200">
                          {formatTemp(saved.current.tempC, unit, true)}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Temperature Unit Toggle */}
        <button
          type="button"
          onClick={onToggleUnit}
          aria-label={t('header.unitToggleAria', {
            unit: unit === 'C' ? t('header.celsius') : t('header.fahrenheit'),
          })}
          data-testid="unit-toggle"
          className="h-10 sm:h-9 compact-landscape:h-7 px-2.5 compact-landscape:px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-xs compact-landscape:text-[10px] font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
        >
          <span className={unit === 'C' ? 'text-white font-semibold' : 'text-slate-400'}>°C</span>
          <span className="text-slate-500">/</span>
          <span className={unit === 'F' ? 'text-white font-semibold' : 'text-slate-400'}>°F</span>
        </button>

        {/* Language Toggle */}
        <button
          type="button"
          onClick={() => i18n.changeLanguage(language === 'en' ? 'pt-BR' : 'en')}
          aria-label={t('header.languageToggleAria', {
            language: language === 'en' ? t('header.english') : t('header.portuguese'),
          })}
          data-testid="lang-toggle"
          className="h-10 sm:h-9 compact-landscape:h-7 px-2.5 compact-landscape:px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-xs compact-landscape:text-[10px] font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
        >
          <span className={language === 'en' ? 'text-white font-semibold' : 'text-slate-400'}>
            EN
          </span>
          <span className="text-slate-500">/</span>
          <span className={language === 'pt-BR' ? 'text-white font-semibold' : 'text-slate-400'}>
            PT
          </span>
        </button>

        {/* Layout Customization */}
        <div ref={customizeWrapRef} className="relative">
          <button
            type="button"
            aria-label={t('header.customize')}
            aria-expanded={customizeOpen}
            onClick={() => {
              setCustomizeOpen((v) => !v)
              setAlertsOpen(false)
              setSavedOpen(false)
            }}
            data-testid="customize-toggle"
            className="flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 compact-landscape:w-7 compact-landscape:h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-200 transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 compact-landscape:w-3.5 compact-landscape:h-3.5" />
          </button>

          {customizeOpen && (
            <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[120px] sm:top-auto sm:mt-2 sm:w-[250px] max-h-[calc(100vh-10rem)] overflow-y-auto aura-scroll rounded-xl bg-[#161F34]/95 backdrop-blur-xl border border-white/14 shadow-2xl p-3.5 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-xs font-semibold tracking-wide text-white uppercase">
                  {t('header.customize')}
                </h3>
                <button
                  type="button"
                  onClick={onShowAllSections}
                  className="text-[11px] font-medium text-sky-300 hover:text-sky-200"
                >
                  {t('header.showAll')}
                </button>
              </div>
              <div className="mt-2 flex items-center gap-1">
                <button
                  type="button"
                  data-testid="layout-edit-toggle"
                  onClick={() => {
                    onToggleLayoutEditing()
                    setCustomizeOpen(false)
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-400/20 px-2 py-2 text-xs font-medium text-sky-100 hover:bg-sky-400/30"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                  {layoutEditing ? t('header.doneEditing') : t('header.editLayout')}
                </button>
                <button
                  type="button"
                  data-testid="layout-reset"
                  onClick={onResetLayout}
                  className="rounded-lg border border-white/10 px-2 py-2 text-[11px] font-medium text-slate-300 hover:bg-white/[0.06]"
                >
                  {t('header.resetLayout')}
                </button>
              </div>
              <ul className="mt-2 space-y-0.5">
                {DASHBOARD_SECTIONS.map((section) => {
                  const visible = !hiddenSections.includes(section)
                  return (
                    <li key={section}>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={visible}
                        data-testid={`section-toggle-${section}`}
                        onClick={() => onToggleSection(section)}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-slate-200 hover:bg-white/[0.06] transition-colors"
                      >
                        <span>{t(`header.sections.${section}`)}</span>
                        <span
                          className={`w-8 h-[18px] rounded-full p-0.5 flex items-center transition-colors ${
                            visible ? 'bg-sky-400/80 justify-end' : 'bg-white/15 justify-start'
                          }`}
                        >
                          <span className="w-3.5 h-3.5 rounded-full bg-white" />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-2 pt-2 border-t border-white/10">
                <div className="px-2.5 pb-1 text-[10px] font-medium tracking-[0.08em] text-slate-400 uppercase">
                  {t('header.textSize')}
                </div>
                <div
                  className="flex items-center gap-1 px-1"
                  role="group"
                  aria-label={t('header.textSize')}
                >
                  {FONT_SCALES.map((scale) => (
                    <button
                      key={scale}
                      type="button"
                      aria-pressed={fontScale === scale}
                      data-testid={`font-scale-${scale}`}
                      onClick={() => onChangeFontScale(scale)}
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        fontScale === scale
                          ? 'bg-white/15 text-white'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.06]'
                      }`}
                    >
                      {t(FONT_SCALE_LABEL_KEYS[scale])}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
