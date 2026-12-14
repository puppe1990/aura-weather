import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { DailyOutlook, TemperatureUnit } from '../types/weather'
import {
  convertWindSpeed,
  formatTemp,
  translateDayLabel,
  type AppLanguage,
} from '../utils/weatherLogic'
import { TiltCard } from './TiltCard'
import { MiniWeatherIcon } from './WeatherIcons'

interface SevenDayOutlookProps {
  daily: DailyOutlook[]
  unit: TemperatureUnit
  dense?: boolean
}

export function SevenDayOutlook({ daily, unit, dense = false }: SevenDayOutlookProps) {
  const { t, i18n } = useTranslation()
  const language: AppLanguage = i18n.language === 'pt-BR' ? 'pt-BR' : 'en'
  const [expandedDay, setExpandedDay] = useState<string | null>(null)
  const prefersReducedMotion = useReducedMotion()

  return (
    <TiltCard
      as="section"
      aria-labelledby="seven-day-heading"
      data-testid="seven-day-card"
      entranceDelay={0.08}
      maxTiltDeg={3.5}
      scaleOnHover={1.01}
      className={`rounded-2xl bg-white/[0.04] hover:border-white/18 border border-white/10 compact-landscape:rounded-xl transition-colors ${
        dense ? 'p-3' : 'p-4 sm:p-5 compact-landscape:p-2'
      }`}
    >
      <h2
        id="seven-day-heading"
        className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase mb-2.5 compact-landscape:mb-1 compact-landscape:text-[9px]"
      >
        {t('outlook.title')}
      </h2>

      <div className="divide-y divide-white/8">
        {daily.map((day, idx) => {
          const isOpen = expandedDay === day.dayLabel
          const wind = convertWindSpeed(day.windKmh, unit)

          return (
            <motion.div
              key={day.dayLabel}
              initial={prefersReducedMotion ? false : { opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.34,
                delay: 0.12 + idx * 0.045,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`${dense ? 'py-0' : 'py-1'} compact-landscape:py-0`}
            >
              <motion.button
                type="button"
                aria-expanded={isOpen}
                whileHover={prefersReducedMotion ? undefined : { x: 2 }}
                transition={{ duration: 0.15 }}
                onClick={() =>
                  setExpandedDay((curr) => (curr === day.dayLabel ? null : day.dayLabel))
                }
                className={`w-full ${dense ? 'py-0.5' : 'py-2.5 sm:py-2'} compact-landscape:py-0 px-1 rounded-lg hover:bg-white/[0.06] transition-colors grid grid-cols-[78px_24px_62px_minmax(0,1fr)] sm:grid-cols-[84px_26px_68px_minmax(0,1fr)] compact-landscape:grid-cols-[64px_18px_minmax(0,1fr)] items-center gap-1.5 compact-landscape:gap-1 text-left`}
              >
                <span className="text-[12px] sm:text-[12.5px] compact-landscape:text-[9px] font-medium text-slate-200 whitespace-nowrap">
                  {translateDayLabel(day.dayLabel, language)}
                </span>
                <span className="flex items-center justify-center">
                  <MiniWeatherIcon
                    condition={day.condition}
                    className="w-5.5 h-5.5 compact-landscape:w-4 compact-landscape:h-4"
                  />
                </span>
                <span
                  data-testid="daily-temp-range"
                  className="text-[12px] sm:text-[12.5px] compact-landscape:text-[10px] font-medium text-white tabular-nums whitespace-nowrap compact-landscape:text-right"
                >
                  {formatTemp(day.highC, unit)}
                  <span className="text-slate-400"> / {formatTemp(day.lowC, unit)}</span>
                </span>
                <span className="text-[11.5px] sm:text-[12px] compact-landscape:hidden text-slate-300 text-right truncate">
                  {t(`conditions.${day.condition}`)}
                </span>
              </motion.button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-1 mb-2 mx-1.5 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/8 grid grid-cols-2 gap-y-1 text-[11px] text-slate-300 tabular-nums"
                  >
                    <span>{t('outlook.rainChance', { value: day.precipChance })}</span>
                    <span className="text-right">
                      {t('outlook.wind', { value: wind.value, unit: wind.label })}
                    </span>
                    <span>{t('outlook.peakUv', { value: day.uvMax })}</span>
                    <span className="text-right">
                      {t('outlook.sun', { rise: day.sunrise, set: day.sunset })}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </TiltCard>
  )
}
