import React, { useState } from 'react';
import type { DailyOutlook, TemperatureUnit } from '../types/weather';
import { convertWindSpeed, formatTemp } from '../utils/weatherLogic';
import { MiniWeatherIcon } from './WeatherIcons';

interface SevenDayOutlookProps {
  daily: DailyOutlook[];
  unit: TemperatureUnit;
}

export function SevenDayOutlook({ daily, unit }: SevenDayOutlookProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="seven-day-heading"
      className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 sm:p-5"
    >
      <h2
        id="seven-day-heading"
        className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase mb-2.5"
      >
        7-DAY OUTLOOK
      </h2>

      <div className="divide-y divide-white/8">
        {daily.map((day) => {
          const isOpen = expandedDay === day.dayLabel;
          const wind = convertWindSpeed(day.windKmh, unit);

          return (
            <div key={day.dayLabel} className="py-1">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedDay((curr) => (curr === day.dayLabel ? null : day.dayLabel))}
                className="w-full py-2.5 sm:py-2 px-1 rounded-lg hover:bg-white/[0.05] transition-colors grid grid-cols-[78px_24px_62px_1fr] sm:grid-cols-[84px_26px_68px_1fr] items-center gap-1.5 text-left"
              >
                <span className="text-[12px] sm:text-[12.5px] font-medium text-slate-200 whitespace-nowrap">
                  {day.dayLabel}
                </span>
                <span className="flex items-center justify-center">
                  <MiniWeatherIcon condition={day.condition} className="w-5.5 h-5.5" />
                </span>
                <span
                  data-testid="daily-temp-range"
                  className="text-[12px] sm:text-[12.5px] font-medium text-white tabular-nums whitespace-nowrap"
                >
                  {formatTemp(day.highC, unit)}
                  <span className="text-slate-400"> / {formatTemp(day.lowC, unit)}</span>
                </span>
                <span className="text-[11.5px] sm:text-[12px] text-slate-300 text-right truncate">
                  {day.conditionText}
                </span>
              </button>

              {isOpen && (
                <div className="mt-1 mb-2 mx-1.5 px-3 py-2 rounded-lg bg-white/[0.05] border border-white/8 grid grid-cols-2 gap-y-1 text-[11px] text-slate-300 tabular-nums">
                  <span>Rain chance: {day.precipChance}%</span>
                  <span className="text-right">
                    Wind: {wind.value} {wind.label}
                  </span>
                  <span>Peak UV: {day.uvMax}</span>
                  <span className="text-right">
                    Sun: {day.sunrise} – {day.sunset}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
