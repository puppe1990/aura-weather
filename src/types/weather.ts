export type TemperatureUnit = 'C' | 'F';

export type WeatherCondition =
  | 'light-rain-night'
  | 'clear-night'
  | 'partly-cloudy-night'
  | 'partly-cloudy-day'
  | 'sunny'
  | 'mostly-sunny'
  | 'rainy'
  | 'scattered-showers'
  | 'thunderstorms'
  | 'cloudy';

export type RadarLayer = 'precipitation' | 'wind' | 'temperature';

export interface HourlyPoint {
  timeLabel: string;
  tempC: number;
  condition: WeatherCondition;
  precipChance: number;
  windKmh: number;
  humidity: number;
}

export interface DailyOutlook {
  dayLabel: string;
  condition: WeatherCondition;
  conditionText: string;
  highC: number;
  lowC: number;
  precipChance: number;
  windKmh: number;
  uvMax: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherAlert {
  id: string;
  title: string;
  severity: 'advisory' | 'watch' | 'warning';
  timeframe: string;
  description: string;
}

export interface RadarHotspot {
  x: number; // 0..100
  y: number; // 0..100
  radius: number;
  intensity: number; // 0..1
}

export interface CityWeather {
  id: string;
  name: string;
  countryCode: string;
  regionLabel: string;
  latitude: number;
  longitude: number;
  timezoneOffsetMinutes: number; // e.g. -180 for GMT -3
  fixedClockDisplay?: {
    time: string;
    period: 'AM' | 'PM';
    dateLabel: string;
    progress: number;
  };
  current: {
    tempC: number;
    feelsLikeC: number;
    condition: WeatherCondition;
    conditionText: string;
    summaryNote: string;
    humidity: number;
    windKmh: number;
    windDirection: string;
    precipChance: number;
    airQuality: number;
    uvIndex: number;
  };
  hourly: HourlyPoint[];
  daily: DailyOutlook[];
  alerts: WeatherAlert[];
  radarHotspots: RadarHotspot[];
  isLiveFetched?: boolean;
}

export interface CitySearchResult {
  id: string;
  name: string;
  countryCode: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezoneOffsetMinutes?: number;
}
