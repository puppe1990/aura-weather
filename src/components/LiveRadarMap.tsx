import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Maximize2, Pause, Play, X } from 'lucide-react'
import type { CityWeather, RadarLayer } from '../types/weather'

interface LiveRadarMapProps {
  city: CityWeather
}

const LAYER_LABEL_KEYS: Record<RadarLayer, string> = {
  precipitation: 'radar.rain',
  wind: 'radar.wind',
  temperature: 'radar.temp',
}

function RadarViewport({
  city,
  layer,
  phase,
  large = false,
}: {
  city: CityWeather
  layer: RadarLayer
  phase: number
  large?: boolean
}) {
  const { t } = useTranslation()
  const driftX = Math.sin(phase * 0.14) * 6
  const driftY = Math.cos(phase * 0.11) * 4

  const palette =
    layer === 'precipitation'
      ? { core: '#FDBA74', mid: '#F97316', outer: '#38BDF8' }
      : layer === 'wind'
        ? { core: '#99F6E4', mid: '#2DD4BF', outer: '#3B82F6' }
        : { core: '#FCA5A5', mid: '#F59E0B', outer: '#A855F7' }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-white/12 bg-[#111B2E] ${
        large
          ? 'h-[320px] sm:h-[420px]'
          : 'h-[165px] md:flex-1 md:min-h-[175px] lg:flex-none lg:h-[155px] compact-landscape:h-[64px] compact-landscape:min-h-0 compact-landscape:flex-none tiny-landscape:h-[48px]'
      }`}
    >
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        aria-label={t('radar.viewportAria', {
          layer: t(LAYER_LABEL_KEYS[layer]),
          city: city.name,
        })}
      >
        <defs>
          <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#16253E" />
            <stop offset="100%" stopColor="#0E192D" />
          </linearGradient>
          <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2E3647" />
            <stop offset="60%" stopColor="#262E3F" />
            <stop offset="100%" stopColor="#1D2638" />
          </linearGradient>
          <radialGradient id="radarCellPrimary" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.core} stopOpacity="0.92" />
            <stop offset="42%" stopColor={palette.mid} stopOpacity="0.62" />
            <stop offset="78%" stopColor={palette.outer} stopOpacity="0.28" />
            <stop offset="100%" stopColor={palette.outer} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="radarCellSecondary" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.mid} stopOpacity="0.72" />
            <stop offset="55%" stopColor={palette.outer} stopOpacity="0.34" />
            <stop offset="100%" stopColor={palette.outer} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ocean base */}
        <rect width="320" height="180" fill="url(#oceanGrad)" />

        {/* Stylized Continental & Coastal Terrain */}
        <path
          d="M0 0 H245 C235 28 242 56 226 84 C214 106 196 125 182 146 C172 160 162 170 156 180 H0 Z"
          fill="url(#landGrad)"
        />
        {/* Topographic regional boundaries */}
        <path
          d="M15 24 L82 40 L146 28 L208 55 L229 79"
          stroke="rgba(226, 232, 240, 0.24)"
          strokeWidth="0.9"
          fill="none"
        />
        <path
          d="M36 92 L95 76 L140 94 L198 112"
          stroke="rgba(226, 232, 240, 0.2)"
          strokeWidth="0.85"
          fill="none"
        />
        <path
          d="M82 40 L95 76 L80 132 L118 168"
          stroke="rgba(226, 232, 240, 0.2)"
          strokeWidth="0.85"
          fill="none"
        />
        <path
          d="M146 28 L140 94 L165 135"
          stroke="rgba(226, 232, 240, 0.18)"
          strokeWidth="0.8"
          fill="none"
        />
        {/* Coastline highlight */}
        <path
          d="M245 0 C235 28 242 56 226 84 C214 106 196 125 182 146 C172 160 162 170 156 180"
          stroke="rgba(186, 230, 253, 0.35)"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Subtle coordinate grid */}
        <g stroke="rgba(148, 163, 184, 0.08)" strokeWidth="0.6">
          <line x1="80" y1="0" x2="80" y2="180" />
          <line x1="160" y1="0" x2="160" y2="180" />
          <line x1="240" y1="0" x2="240" y2="180" />
          <line x1="0" y1="60" x2="320" y2="60" />
          <line x1="0" y1="120" x2="320" y2="120" />
        </g>

        {/* Animated Radar Plumes */}
        {city.radarHotspots.map((spot, idx) => {
          const cx = (spot.x / 100) * 320 + driftX * (idx % 2 === 0 ? 1 : -0.7)
          const cy = (spot.y / 100) * 180 + driftY * (idx % 2 === 0 ? 0.8 : -0.6)
          const r = spot.radius * 2.2
          return (
            <ellipse
              key={idx}
              cx={cx}
              cy={cy}
              rx={r}
              ry={r * 0.78}
              fill={idx === 0 ? 'url(#radarCellPrimary)' : 'url(#radarCellSecondary)'}
              opacity={0.55 + spot.intensity * 0.45}
            />
          )
        })}

        {/* Wind vectors when wind layer is active */}
        {layer === 'wind' && (
          <g stroke="rgba(153, 246, 228, 0.55)" strokeWidth="1.2" strokeLinecap="round">
            {[
              [52, 46, 76, 38],
              [118, 68, 144, 58],
              [185, 52, 212, 44],
              [92, 124, 118, 114],
              [155, 134, 180, 122],
              [224, 108, 248, 98],
            ].map(([x1, y1, x2, y2], idx) => (
              <line key={idx} x1={x1 + driftX * 0.6} y1={y1} x2={x2 + driftX * 0.6} y2={y2} />
            ))}
          </g>
        )}

        {/* Active City Marker Reticle */}
        <g transform="translate(168, 92)">
          <circle
            cx="0"
            cy="0"
            r="10"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="1"
            fill="none"
          />
          <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Subtle corner coordinate label */}
      <div className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded bg-slate-950/65 backdrop-blur-sm text-[10px] font-mono text-slate-200/85 tabular-nums">
        {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°
      </div>
    </div>
  )
}

export function LiveRadarMap({ city }: LiveRadarMapProps) {
  const { t } = useTranslation()
  const [layer, setLayer] = useState<RadarLayer>('precipitation')
  const [isPlaying, setIsPlaying] = useState(false)
  const [phase, setPhase] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!isPlaying) return
    const id = window.setInterval(() => {
      setPhase((p) => p + 1)
    }, 180)
    return () => window.clearInterval(id)
  }, [isPlaying])

  return (
    <>
      <section
        aria-labelledby="radar-heading"
        className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 sm:p-5 compact-landscape:p-2 compact-landscape:rounded-xl flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 compact-landscape:mb-1">
          <h2
            id="radar-heading"
            className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase whitespace-nowrap shrink-0 compact-landscape:text-[9px]"
          >
            {t('radar.title')}
          </h2>

          <div className="flex items-center gap-1 sm:gap-0.5 shrink-0">
            {(Object.keys(LAYER_LABEL_KEYS) as RadarLayer[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLayer(key)}
                className={`px-2 py-1 sm:px-1.5 sm:py-0.5 compact-landscape:px-1 compact-landscape:py-0 tiny-landscape:hidden rounded text-[11px] sm:text-[10px] compact-landscape:text-[8px] font-medium transition-colors ${
                  layer === key ? 'bg-white/16 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t(LAYER_LABEL_KEYS[key])}
              </button>
            ))}
            <button
              type="button"
              aria-label={isPlaying ? t('radar.pause') : t('radar.play')}
              onClick={() => setIsPlaying((p) => !p)}
              className="w-7 h-7 sm:w-6 sm:h-6 compact-landscape:w-5 compact-landscape:h-5 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 sm:w-3 sm:h-3 compact-landscape:w-2.5 compact-landscape:h-2.5" />
              ) : (
                <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3 compact-landscape:w-2.5 compact-landscape:h-2.5" />
              )}
            </button>
            <button
              type="button"
              aria-label={t('radar.expand')}
              onClick={() => setModalOpen(true)}
              className="w-7 h-7 sm:w-6 sm:h-6 compact-landscape:w-5 compact-landscape:h-5 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5 sm:w-3 sm:h-3 compact-landscape:w-2.5 compact-landscape:h-2.5" />
            </button>
          </div>
        </div>

        <RadarViewport city={city} layer={layer} phase={phase} />
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('radar.expandedAria', { city: city.name })}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div className="w-full max-w-3xl rounded-2xl bg-[#162036] border border-white/15 shadow-2xl p-5">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  {t('radar.modalTitle', { city: city.name, country: city.countryCode })}
                </h3>
                <p className="text-xs text-slate-400">
                  {t('radar.modalLayer', {
                    layer: t(LAYER_LABEL_KEYS[layer]),
                    region: city.regionLabel,
                  })}
                </p>
              </div>
              <button
                type="button"
                aria-label={t('radar.close')}
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 text-slate-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <RadarViewport city={city} layer={layer} phase={phase} large />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-lg">
                {(Object.keys(LAYER_LABEL_KEYS) as RadarLayer[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLayer(key)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      layer === key ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {t(LAYER_LABEL_KEYS[key])}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-medium text-white flex items-center gap-1.5"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? t('radar.pauseSweep') : t('radar.animate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
