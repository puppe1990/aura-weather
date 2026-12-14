import React from 'react'
import { useTranslation } from 'react-i18next'
import type { FormattedClock } from '../utils/weatherLogic'

interface ClockDialProps {
  clock: FormattedClock
}

export function ClockDial({ clock }: ClockDialProps) {
  const { t, i18n } = useTranslation()
  const use24h = i18n.language === 'pt-BR'
  const size = 196
  const center = size / 2
  const ringRadius = 86
  const circumference = 2 * Math.PI * ringRadius
  // Subtle glowing arc covering ~22% of the ring positioned according to local hour progress
  const arcFraction = 0.22
  const dashLength = circumference * arcFraction
  const startAngleDeg = clock.progress * 360 - 90 - (arcFraction * 360) / 2

  const ticks = Array.from({ length: 60 }, (_, idx) => {
    const isMajor = idx % 5 === 0
    const angleRad = ((idx * 6 - 90) * Math.PI) / 180
    const innerR = isMajor ? 74 : 76.5
    const outerR = isMajor ? 81 : 79.5
    return {
      x1: center + Math.cos(angleRad) * innerR,
      y1: center + Math.sin(angleRad) * innerR,
      x2: center + Math.cos(angleRad) * outerR,
      y2: center + Math.sin(angleRad) * outerR,
      isMajor,
    }
  })

  return (
    <div className="relative flex items-center justify-center w-[156px] h-[156px] sm:w-[192px] sm:h-[192px] xl:w-[198px] xl:h-[198px] compact-landscape:w-[100px] compact-landscape:h-[100px] select-none">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="clockArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id="clockInnerFace" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#3B4D70" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#141E33" stopOpacity="0.45" />
          </radialGradient>
        </defs>

        {/* Subtle inner glass circle */}
        <circle
          cx={center}
          cy={center}
          r={ringRadius}
          fill="url(#clockInnerFace)"
          stroke="rgba(191, 219, 254, 0.24)"
          strokeWidth="1.5"
        />

        {/* Tick marks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? 'rgba(226, 232, 240, 0.55)' : 'rgba(148, 163, 184, 0.28)'}
            strokeWidth={t.isMajor ? 1.5 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Luminous rotating time arc */}
        <circle
          cx={center}
          cy={center}
          r={ringRadius}
          fill="none"
          stroke="url(#clockArcGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray={`${dashLength} ${circumference}`}
          transform={`rotate(${startAngleDeg} ${center} ${center})`}
          className="transition-transform duration-500 ease-out"
        />
      </svg>

      {/* Center Digital Clock Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
        <div className="flex items-baseline gap-1">
          <span
            data-testid="clock-time"
            className="font-display text-[32px] sm:text-[40px] xl:text-[42px] compact-landscape:text-[19px] font-semibold tracking-tight text-white tabular-nums leading-none drop-shadow-[0_2px_12px_rgba(147,197,253,0.3)]"
          >
            {use24h ? clock.time24 : clock.time}
            <span className="text-[0.55em] font-medium text-sky-100/70 tracking-normal">
              :{clock.seconds}
            </span>
          </span>
          {!use24h && (
            <span className="text-[13px] sm:text-[16px] compact-landscape:text-[9px] font-medium text-sky-100/80 tracking-wide">
              {clock.period}
            </span>
          )}
        </div>
        <div className="mt-1 sm:mt-1.5 text-[9px] sm:text-[10px] font-medium tracking-[0.12em] sm:tracking-[0.14em] text-slate-300/75 uppercase tabular-nums compact-landscape:hidden">
          {t('clock.localTime')} · {clock.gmtLabel}
        </div>
      </div>
    </div>
  )
}
