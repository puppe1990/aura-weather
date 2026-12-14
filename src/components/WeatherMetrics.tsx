import React from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useReducedMotion } from 'motion/react'
import type { CityWeather, TemperatureUnit } from '../types/weather'
import { convertWindSpeed, getAqiStatus, getUvStatus } from '../utils/weatherLogic'
import { TiltCard } from './TiltCard'

interface WeatherMetricsProps {
  current: CityWeather['current']
  unit: TemperatureUnit
}

export function WeatherMetrics({ current, unit }: WeatherMetricsProps) {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion()
  const wind = convertWindSpeed(current.windKmh, unit)
  const aqi = getAqiStatus(current.airQuality)
  const uv = getUvStatus(current.uvIndex)

  const ringRadius = 21
  const ringCircumference = 2 * Math.PI * ringRadius
  const humidityDash = (Math.min(100, Math.max(0, current.humidity)) / 100) * ringCircumference

  const aqiGlowColor =
    aqi.tone === 'good' ? '#34D399' : aqi.tone === 'moderate' ? '#FBBF24' : '#F87171'

  return (
    <motion.section
      aria-labelledby="weather-metrics-heading"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 sm:p-5 compact-landscape:p-2 compact-landscape:rounded-xl"
    >
      <h2
        id="weather-metrics-heading"
        className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase mb-3.5 sm:mb-4 compact-landscape:mb-1 compact-landscape:text-[9px]"
      >
        {t('metrics.title')}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-6 compact-landscape:grid-cols-6 gap-2.5 sm:gap-3.5 compact-landscape:gap-1.5">
        {/* Humidity */}
        <TiltCard
          data-testid="metric-card-humidity"
          entranceDelay={0.05}
          maxTiltDeg={6}
          className="col-span-1 sm:col-span-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.065] hover:border-white/20 border border-white/10 px-3 sm:px-4 py-3 sm:py-4 compact-landscape:px-2 compact-landscape:py-1.5 flex items-center gap-2.5 sm:gap-3.5 transition-colors"
        >
          <div className="relative w-10 h-10 sm:w-12 sm:h-12 compact-landscape:hidden shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 52 52"
              className="w-10 h-10 sm:w-12 sm:h-12 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="4.5"
              />
              <motion.circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="none"
                stroke="#85B6F5"
                strokeWidth="4.5"
                strokeLinecap="round"
                initial={
                  prefersReducedMotion ? false : { strokeDasharray: `0 ${ringCircumference}` }
                }
                animate={{ strokeDasharray: `${humidityDash} ${ringCircumference}` }}
                transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <svg
              viewBox="0 0 16 20"
              fill="none"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute"
              aria-hidden="true"
            >
              <path
                d="M8 1.5C8 1.5 2.5 8.2 2.5 12.2C2.5 15.2 4.96 17.5 8 17.5C11.04 17.5 13.5 15.2 13.5 12.2C13.5 8.2 8 1.5 8 1.5Z"
                fill="#93C5FD"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] compact-landscape:text-[8px] font-medium tracking-[0.08em] sm:tracking-[0.1em] text-slate-400 uppercase">
              {t('metrics.humidity')}
            </div>
            <div className="mt-0.5 font-display text-lg sm:text-xl compact-landscape:text-sm font-semibold text-white tabular-nums">
              {current.humidity}%
            </div>
          </div>
        </TiltCard>

        {/* Wind Speed */}
        <TiltCard
          data-testid="metric-card-wind"
          entranceDelay={0.11}
          maxTiltDeg={6}
          className="col-span-1 sm:col-span-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.065] hover:border-white/20 border border-white/10 px-3 sm:px-4 py-3 sm:py-4 compact-landscape:px-2 compact-landscape:py-1.5 flex items-center justify-between gap-2 sm:gap-3 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-[10px] compact-landscape:text-[8px] font-medium tracking-[0.08em] sm:tracking-[0.1em] text-slate-400 uppercase">
              {t('metrics.wind')}
            </div>
            <div className="mt-0.5 font-display text-[15px] sm:text-[19px] compact-landscape:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
              {wind.value} {wind.label}{' '}
              <span className="text-slate-400 font-normal text-xs sm:text-sm compact-landscape:text-[10px]">
                · {current.windDirection}
              </span>
            </div>
          </div>
          <svg
            viewBox="0 0 44 36"
            fill="none"
            className="hidden sm:block compact-landscape:hidden w-11 h-9 shrink-0"
            aria-hidden="true"
          >
            <path
              d="M4 13H26C29.5 13 32 10.6 32 7.8C32 5 29.8 3 27 3C24.5 3 22.8 4.6 22.5 6.8"
              stroke="#A5B8D6"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M2 19H35C38.5 19 41 16.8 41 14C41 11.4 38.8 9.4 36.2 9.4"
              stroke="#CBD5E1"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M7 25H27C30.2 25 32.5 27 32.5 29.6C32.5 32 30.5 33.8 28 33.8C25.8 33.8 24.3 32.3 24 30.5"
              stroke="#89A4CB"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </TiltCard>

        {/* Precipitation */}
        <TiltCard
          data-testid="metric-card-precipitation"
          entranceDelay={0.17}
          maxTiltDeg={7}
          className="col-span-1 sm:col-span-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.065] hover:border-white/20 border border-white/10 p-3.5 sm:p-4 compact-landscape:p-1.5 flex flex-col justify-between min-h-[96px] sm:min-h-[118px] compact-landscape:min-h-0 transition-colors"
        >
          <div className="flex items-center gap-1 compact-landscape:hidden" aria-hidden="true">
            <svg viewBox="0 0 14 18" fill="none" className="w-4 h-5">
              <path
                d="M7 1.5C7 1.5 2 7.5 2 11.2C2 14.1 4.24 16.5 7 16.5C9.76 16.5 12 14.1 12 11.2C12 7.5 7 1.5 7 1.5Z"
                fill="#7CC0FF"
              />
            </svg>
            <svg viewBox="0 0 14 18" fill="none" className="w-3 h-4 -mt-3">
              <path
                d="M7 1.5C7 1.5 2 7.5 2 11.2C2 14.1 4.24 16.5 7 16.5C9.76 16.5 12 14.1 12 11.2C12 7.5 7 1.5 7 1.5Z"
                fill="#93C5FD"
              />
            </svg>
          </div>
          <div className="mt-2 compact-landscape:mt-0.5">
            <div className="text-[10px] compact-landscape:text-[8px] font-medium tracking-[0.09em] text-slate-400 uppercase">
              {t('metrics.precipitation')}
            </div>
            <div className="mt-0.5 font-display text-lg compact-landscape:text-sm font-semibold text-white tabular-nums">
              {current.precipChance}%
            </div>
          </div>
        </TiltCard>

        {/* Air Quality */}
        <TiltCard
          data-testid="metric-card-aqi"
          entranceDelay={0.23}
          maxTiltDeg={7}
          className="col-span-1 sm:col-span-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.065] hover:border-white/20 border border-white/10 p-3.5 sm:p-4 compact-landscape:p-1.5 flex flex-col justify-between min-h-[96px] sm:min-h-[118px] compact-landscape:min-h-0 transition-colors"
        >
          <div
            className="relative w-7 h-7 compact-landscape:hidden flex items-center justify-center"
            aria-hidden="true"
          >
            <span
              className="w-6 h-6 rounded-full opacity-30 blur-[3px] absolute"
              style={{ backgroundColor: aqiGlowColor }}
            />
            <span
              className="w-4 h-4 rounded-full border border-white/30 relative"
              style={{
                background: `radial-gradient(circle at 35% 35%, #FFFFFF, ${aqiGlowColor})`,
              }}
            />
          </div>
          <div className="mt-2 compact-landscape:mt-0.5">
            <div className="text-[10px] compact-landscape:text-[8px] font-medium tracking-[0.09em] text-slate-400 uppercase">
              {t('metrics.airQuality')}
            </div>
            <div className="mt-0.5 font-display text-lg compact-landscape:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
              {current.airQuality}{' '}
              <span className="text-sm compact-landscape:text-[10px] font-normal text-slate-300">
                · {t(`aqi.${aqi.tone === 'poor' ? 'unhealthy' : aqi.tone}`)}
              </span>
            </div>
          </div>
        </TiltCard>

        {/* UV Index */}
        <TiltCard
          data-testid="metric-card-uv"
          entranceDelay={0.29}
          maxTiltDeg={7}
          className="col-span-2 sm:col-span-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.065] hover:border-white/20 border border-white/10 p-3.5 sm:p-4 compact-landscape:p-1.5 flex flex-row-reverse sm:flex-col compact-landscape:flex-row items-center sm:items-stretch justify-between sm:min-h-[118px] compact-landscape:min-h-0 transition-colors"
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="w-6 h-6 compact-landscape:hidden shrink-0"
            aria-hidden="true"
          >
            <circle cx="14" cy="14" r="5.2" stroke="#F6C86E" strokeWidth="1.8" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="14"
                y1="3.5"
                x2="14"
                y2="6"
                stroke="#F6C86E"
                strokeWidth="1.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 14 14)`}
              />
            ))}
          </svg>
          <div className="sm:mt-2 compact-landscape:mt-0">
            <div className="text-[10px] compact-landscape:text-[8px] font-medium tracking-[0.09em] text-slate-400 uppercase">
              {t('metrics.uv')}
            </div>
            <div className="mt-0.5 font-display text-lg compact-landscape:text-sm font-semibold text-white tabular-nums whitespace-nowrap">
              {current.uvIndex}{' '}
              <span className="text-sm compact-landscape:text-[10px] font-normal text-slate-300">
                · {t(`uv.${uv.tone}`)}
              </span>
            </div>
          </div>
        </TiltCard>
      </div>
    </motion.section>
  )
}
