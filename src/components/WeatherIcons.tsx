import React from 'react'
import type { WeatherCondition } from '../types/weather'

export function AuraBrandOrb({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="auraOrbBg" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#3B4F78" />
          <stop offset="55%" stopColor="#1B2642" />
          <stop offset="100%" stopColor="#0E1528" />
        </radialGradient>
        <linearGradient
          id="auraOrbRing"
          x1="4"
          y1="4"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E2ECFF" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#8AAAE5" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#F5C77E" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <circle
        cx="18"
        cy="18"
        r="14.5"
        fill="url(#auraOrbBg)"
        stroke="url(#auraOrbRing)"
        strokeWidth="1.4"
      />
      <circle
        cx="18"
        cy="18"
        r="7.5"
        fill="#0B1120"
        stroke="#7AA2E3"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
      <circle cx="15.5" cy="15.5" r="2.2" fill="#DCE9FF" fillOpacity="0.85" />
      <circle cx="28.5" cy="10.5" r="1.4" fill="#F6D58E" />
      <circle cx="8.5" cy="24.5" r="1" fill="#A5C4F7" fillOpacity="0.8" />
    </svg>
  )
}

export function HeroWeatherIllustration({ condition }: { condition: WeatherCondition }) {
  const showMoon =
    condition === 'light-rain-night' ||
    condition === 'clear-night' ||
    condition === 'partly-cloudy-night'
  const showSun =
    condition === 'sunny' || condition === 'mostly-sunny' || condition === 'partly-cloudy-day'
  const showCloud = condition !== 'clear-night' && condition !== 'sunny'
  const showRain =
    condition === 'light-rain-night' ||
    condition === 'rainy' ||
    condition === 'drizzle' ||
    condition === 'scattered-showers' ||
    condition === 'thunderstorms'
  const showLightning = condition === 'thunderstorms'

  return (
    <svg
      viewBox="0 0 220 170"
      fill="none"
      className="w-[148px] h-[116px] sm:w-[190px] sm:h-[148px] xl:w-[205px] xl:h-[160px] drop-shadow-[0_14px_28px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="moonGlow" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFF5D6" />
          <stop offset="55%" stopColor="#F6D186" />
          <stop offset="100%" stopColor="#C9974B" />
        </radialGradient>
        <radialGradient id="sunGlow" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="50%" stopColor="#FACC5B" />
          <stop offset="100%" stopColor="#E58D2E" />
        </radialGradient>
        <linearGradient
          id="cloudBack"
          x1="60"
          y1="52"
          x2="140"
          y2="112"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.72" />
          <stop offset="65%" stopColor="#475569" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#1E293B" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient
          id="cloudFront"
          x1="42"
          y1="68"
          x2="150"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#64748B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#263349" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="dropGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Ambient halo */}
      {showMoon && (
        <circle cx="132" cy="60" r="44" fill="#F6D186" fillOpacity="0.12" filter="url(#softGlow)" />
      )}
      {showSun && (
        <circle cx="122" cy="68" r="48" fill="#FACC5B" fillOpacity="0.18" filter="url(#softGlow)" />
      )}

      {/* Crescent Moon */}
      {showMoon && (
        <g
          transform={
            condition === 'clear-night' ? 'translate(-22, 12) scale(1.18)' : 'translate(0, 0)'
          }
        >
          <path
            d="M144 26C125.5 29.8 113 47.4 116.8 66.2C120.6 85 138.8 97 157.5 93.2C162.8 92.1 167.6 89.8 171.6 86.5C157.5 87.2 144.6 77.6 141.7 63.3C138.9 49.4 146.9 35.6 159.8 30.8C154.9 27.2 149.4 25 144 26Z"
            fill="url(#moonGlow)"
          />
        </g>
      )}

      {/* Radiant Sun */}
      {showSun && (
        <g transform={condition === 'sunny' ? 'translate(-12, 8) scale(1.12)' : 'translate(8, -4)'}>
          <circle cx="120" cy="66" r="28" fill="url(#sunGlow)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="120"
              y1="26"
              x2="120"
              y2="33"
              stroke="#FDE68A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeOpacity="0.7"
              transform={`rotate(${deg} 120 66)`}
            />
          ))}
        </g>
      )}

      {/* Back Cloud */}
      {showCloud && (
        <path
          d="M52 108C39.8 108 30 98.4 30 86.5C30 75.5 38.4 66.5 49.2 65.2C54.2 51.8 67.2 42.5 82.4 42.5C100.8 42.5 116 56.4 118.2 74.2C127.8 75.6 135 83.8 135 93.6C135 101.6 128.6 108 120.6 108H52Z"
          fill="url(#cloudBack)"
        />
      )}

      {/* Front Volumetric Cloud */}
      {showCloud && (
        <path
          d="M66 122C51.6 122 40 110.6 40 96.5C40 83.6 49.7 72.9 62.3 71.3C68.1 55.4 83.3 44.2 101.2 44.2C122.4 44.2 139.9 59.9 142.8 80.2C155.1 81.4 164.8 91.6 164.8 104.2C164.8 114.1 156.7 122 146.8 122H66Z"
          fill="url(#cloudFront)"
          stroke="#E2E8F0"
          strokeOpacity="0.22"
          strokeWidth="1"
        />
      )}

      {/* Rain Droplets */}
      {showRain && (
        <g className="animate-rain">
          {[
            { x: 58, y: 129 },
            { x: 76, y: 136 },
            { x: 94, y: 128 },
            { x: 112, y: 137 },
            { x: 130, y: 129 },
            { x: 146, y: 135 },
            { x: 67, y: 149 },
            { x: 86, y: 154 },
            { x: 104, y: 150 },
            { x: 122, y: 155 },
            { x: 139, y: 148 },
          ].map((drop, i) => (
            <path
              key={i}
              d={`M${drop.x} ${drop.y}C${drop.x - 2.6} ${drop.y + 4.2} ${drop.x - 3} ${drop.y + 7.2} ${drop.x} ${drop.y + 8.5}C${drop.x + 3} ${drop.y + 7.2} ${drop.x + 2.6} ${drop.y + 4.2} ${drop.x} ${drop.y}Z`}
              fill="url(#dropGrad)"
              fillOpacity={0.9}
            />
          ))}
        </g>
      )}

      {/* Lightning Bolt */}
      {showLightning && (
        <path
          d="M107 115L96 135H106L100 156L121 131H110L117 115H107Z"
          fill="#FBBF24"
          stroke="#FEF3C7"
          strokeWidth="0.8"
        />
      )}
    </svg>
  )
}

export function MiniWeatherIcon({
  condition,
  className = 'w-7 h-7',
}: {
  condition: WeatherCondition
  className?: string
}) {
  switch (condition) {
    case 'sunny':
    case 'mostly-sunny':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="6" fill="#FBBF24" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="16"
              y1="4.5"
              x2="16"
              y2="7"
              stroke="#FDE68A"
              strokeWidth="1.8"
              strokeLinecap="round"
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
        </svg>
      )

    case 'clear-night':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M19.5 7.2C14.7 8.1 11.4 12.6 12.3 17.5C13.2 22.4 17.9 25.5 22.8 24.6C24.2 24.3 25.4 23.7 26.4 22.9C22.8 23 19.5 20.5 18.8 16.8C18.1 13.2 20.2 9.6 23.5 8.4C22.2 7.5 20.9 7 19.5 7.2Z"
            fill="#E2E8F0"
          />
        </svg>
      )

    case 'partly-cloudy-night':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M21.5 6.5C18.5 7.1 16.4 10 17 13C17.6 16 20.6 18 23.6 17.4C24.5 17.2 25.2 16.8 25.8 16.3C23.5 16.4 21.5 14.8 21.1 12.5C20.7 10.3 22 8 24.1 7.2C23.3 6.7 22.4 6.4 21.5 6.5Z"
            fill="#F6D186"
          />
          <path
            d="M9.5 23.5C7 23.5 5 21.6 5 19.2C5 17 6.7 15.2 8.8 14.9C9.8 12.2 12.4 10.3 15.4 10.3C19.1 10.3 22.1 13 22.6 16.5C24.6 16.8 26.2 18.5 26.2 20.6C26.2 22.2 24.8 23.5 23.1 23.5H9.5Z"
            fill="#CBD5E1"
          />
        </svg>
      )

    case 'partly-cloudy-day':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <circle cx="20.5" cy="11.5" r="4.8" fill="#FBBF24" />
          <path
            d="M9 24C6.5 24 4.5 22.1 4.5 19.7C4.5 17.5 6.2 15.7 8.3 15.4C9.3 12.7 11.9 10.8 14.9 10.8C18.6 10.8 21.6 13.5 22.1 17C24.1 17.3 25.7 19 25.7 21.1C25.7 22.7 24.3 24 22.6 24H9Z"
            fill="#E2E8F0"
          />
        </svg>
      )

    case 'cloudy':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 22.5C6 22.5 4 20.6 4 18.2C4 16 5.7 14.2 7.8 13.9C8.8 11.2 11.4 9.3 14.4 9.3C18.1 9.3 21.1 12 21.6 15.5C23.6 15.8 25.2 17.5 25.2 19.6C25.2 21.2 23.8 22.5 22.1 22.5H8.5Z"
            fill="#94A3B8"
          />
          <path
            d="M12.5 24.5C10.5 24.5 8.8 22.9 8.8 20.9C8.8 19.1 10.2 17.6 12 17.3C12.8 15.1 14.9 13.5 17.4 13.5C20.4 13.5 22.9 15.7 23.3 18.6C25 18.9 26.3 20.3 26.3 22C26.3 23.4 25.1 24.5 23.7 24.5H12.5Z"
            fill="#CBD5E1"
          />
        </svg>
      )

    case 'thunderstorms':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 20C6.2 20 4.5 18.3 4.5 16.1C4.5 14 6 12.3 8 12C9 9.5 11.4 7.8 14.2 7.8C17.6 7.8 20.4 10.3 20.9 13.5C22.7 13.8 24.2 15.3 24.2 17.2C24.2 18.7 22.9 20 21.3 20H8.5Z"
            fill="#94A3B8"
          />
          <path d="M15.5 18.5L13 23H15.5L14 28L18.5 22H16L17.5 18.5H15.5Z" fill="#FBBF24" />
          <circle cx="9.5" cy="24.5" r="1.2" fill="#60A5FA" />
          <circle cx="20.5" cy="24.5" r="1.2" fill="#60A5FA" />
        </svg>
      )

    case 'light-rain-night':
    case 'drizzle':
    case 'rainy':
    case 'scattered-showers':
    default:
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
          <path
            d="M8.5 20C6.2 20 4.5 18.3 4.5 16.1C4.5 14 6 12.3 8 12C9 9.5 11.4 7.8 14.2 7.8C17.6 7.8 20.4 10.3 20.9 13.5C22.7 13.8 24.2 15.3 24.2 17.2C24.2 18.7 22.9 20 21.3 20H8.5Z"
            fill="#94A3B8"
          />
          <line
            x1="10.5"
            y1="22.5"
            x2="9.5"
            y2="26"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="15.5"
            y1="22.5"
            x2="14.5"
            y2="26.5"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="20.5"
            y1="22.5"
            x2="19.5"
            y2="26"
            stroke="#60A5FA"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )
  }
}

export function DropletIcon({ className = 'w-2.5 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 15" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 1C6 1 1 6.8 1 10C1 12.76 3.24 14.5 6 14.5C8.76 14.5 11 12.76 11 10C11 6.8 6 1 6 1Z"
        fill="#7CC0FF"
      />
    </svg>
  )
}
