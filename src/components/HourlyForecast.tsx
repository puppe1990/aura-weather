import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HourlyPoint, TemperatureUnit } from '../types/weather';
import { formatTemp, paginateHourly } from '../utils/weatherLogic';
import { DropletIcon, MiniWeatherIcon } from './WeatherIcons';

interface HourlyForecastProps {
  hourly: HourlyPoint[];
  unit: TemperatureUnit;
}

const VISIBLE_SLOTS = 6;

export function HourlyForecast({ hourly, unit }: HourlyForecastProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string | null>(null);

  const { items, clampedStart, maxStart } = paginateHourly(hourly, startIndex, VISIBLE_SLOTS);
  const canPrev = clampedStart > 0;
  const canNext = clampedStart < maxStart;

  const progressWidthPct =
    hourly.length > 0 ? Math.min(100, Math.round((VISIBLE_SLOTS / hourly.length) * 100)) : 100;
  const progressLeftPct =
    maxStart > 0 ? Math.round((clampedStart / maxStart) * (100 - progressWidthPct)) : 0;

  const activePoint = items.find((h) => h.timeLabel === selectedSlotTime) || null;

  return (
    <section aria-labelledby="hourly-forecast-heading" className="px-1">
      <div className="flex items-center justify-between mb-3.5">
        <h2
          id="hourly-forecast-heading"
          className="text-xs font-semibold tracking-[0.12em] text-slate-200 uppercase"
        >
          HOURLY FORECAST
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous hours"
            disabled={!canPrev}
            onClick={() => setStartIndex((prev) => Math.max(0, prev - 2))}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next hours"
            disabled={!canNext}
            onClick={() => setStartIndex((prev) => Math.min(maxStart, prev + 2))}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hourly Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {items.map((slot) => {
          const isSelected = selectedSlotTime === slot.timeLabel;
          return (
            <button
              key={slot.timeLabel}
              type="button"
              onClick={() =>
                setSelectedSlotTime((curr) => (curr === slot.timeLabel ? null : slot.timeLabel))
              }
              aria-pressed={isSelected}
              className={`group flex flex-col items-center py-2.5 px-1 rounded-xl transition-colors text-center ${
                isSelected
                  ? 'bg-white/12 ring-1 ring-white/20'
                  : 'hover:bg-white/[0.06]'
              }`}
            >
              <span className="text-[11px] font-medium text-slate-300/80 whitespace-nowrap">
                {slot.timeLabel}
              </span>
              <span
                data-testid="hourly-temp"
                className="mt-1.5 font-display text-lg sm:text-[19px] font-semibold text-white tabular-nums"
              >
                {formatTemp(slot.tempC, unit)}
              </span>
              <div className="my-2.5">
                <MiniWeatherIcon condition={slot.condition} className="w-8 h-8" />
              </div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-300 tabular-nums">
                <DropletIcon className="w-2.5 h-3" />
                <span>{slot.precipChance}%</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Optional subtle selected hour telemetry readout */}
      {activePoint && (
        <div className="mt-2 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-between text-[11px] text-slate-300 tabular-nums">
          <span>
            {activePoint.timeLabel} detail · Wind{' '}
            {unit === 'F'
              ? `${Math.round(activePoint.windKmh * 0.621)} mph`
              : `${activePoint.windKmh} km/h`}
          </span>
          <span>Humidity {activePoint.humidity}%</span>
        </div>
      )}

      {/* Horizontal scroll indicator bar */}
      <div className="mt-3.5 h-[3px] w-full rounded-full bg-white/10 relative overflow-hidden">
        <div
          className="absolute top-0 h-full rounded-full bg-white/40 transition-all duration-200"
          style={{ width: `${progressWidthPct}%`, left: `${progressLeftPct}%` }}
        />
      </div>
    </section>
  );
}
