import { useMemo } from 'react';
import { useFarmWeather } from '../hooks/useFarmWeather';
import { FARM_LOCATION } from '../data/farmLocation';
import { weatherThemeForCode } from '../utils/weatherTheme';

function weatherEmoji(code: number) {
  if (code === 0 || code === 1) return '☀️';
  if (code === 2) return '⛅';
  if (code === 3) return '☁️';
  if (code >= 51 && code <= 67) return '🌦️';
  if (code >= 80) return '🌧️';
  if (code >= 95) return '⛈️';
  return '⛅';
}

function RainOverlay() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40" aria-hidden>
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="weather-rain-streak absolute w-px h-16 top-0"
          style={{
            left: `${(i / 18) * 100}%`,
            animationDelay: `${(i % 7) * 0.12}s`,
            animationDuration: `${0.85 + (i % 5) * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}

const DEFAULT_THEME = weatherThemeForCode(2);

export function RegionWeatherCard() {
  const { weather, loading, error } = useFarmWeather();
  const theme = useMemo(
    () => (weather ? weatherThemeForCode(weather.currentWeatherCode) : DEFAULT_THEME),
    [weather]
  );

  return (
    <div
      className={`weather-scene relative rounded-2xl border shadow-lg overflow-hidden transition-[border-color,box-shadow] duration-700 ${theme.border}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${theme.shell} weather-gradient-shift transition-all duration-700`}
        aria-hidden
      />
      <div
        className={`weather-orb weather-orb-a w-40 h-40 sm:w-56 sm:h-56 -top-10 -left-8 ${theme.orbA}`}
        aria-hidden
      />
      <div
        className={`weather-orb weather-orb-b w-48 h-48 sm:w-64 sm:h-64 -bottom-16 right-0 ${theme.orbB}`}
        aria-hidden
      />
      {theme.variant === 'rain' && <RainOverlay />}
      {theme.variant === 'storm' && (
        <div className="absolute inset-0 bg-white weather-storm-pulse pointer-events-none" aria-hidden />
      )}

      <div className="relative weather-panel-3d">
        <div
          className={`px-5 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b ${theme.border}`}
        >
          <div>
            <p className={`ui-label mb-1 ${theme.muted}`}>Live weather</p>
            <h3 className={`font-display text-2xl sm:text-3xl ${theme.title}`}>{FARM_LOCATION.name}</h3>
            <p className={`text-sm mt-1 font-sans font-light ${theme.muted}`}>
              Kotaladinne, Gauribidanur
            </p>
          </div>
          {loading && <p className={`text-sm font-sans ${theme.muted}`}>Loading forecast…</p>}
          {error && <p className={`text-sm font-sans ${theme.muted}`}>{error}</p>}
          {weather && (
            <div className="text-left sm:text-right">
              <p className={`text-5xl sm:text-6xl font-light leading-none ${theme.temp}`}>
                {weather.currentC}°
              </p>
              <p className={`text-sm mt-2 font-sans font-light ${theme.muted}`}>
                {weather.currentLabel}
              </p>
              <p className={`text-xs mt-1 font-sans ${theme.muted} opacity-80`}>
                Open-Meteo · Asia/Kolkata
              </p>
            </div>
          )}
        </div>
        {weather && (
          <div className={`px-4 sm:px-8 py-5 overflow-x-auto ${theme.footerBg}`}>
            <div className="flex gap-3 sm:gap-5 min-w-max sm:min-w-0 sm:justify-between">
              {weather.daily.slice(0, 8).map((d) => (
                <div key={d.date} className="text-center w-14 sm:flex-1 sm:max-w-[4.5rem]">
                  <p className={`text-xs mb-1 font-sans ${theme.muted}`}>{d.dayLabel}</p>
                  <p className="text-lg mb-1" aria-hidden>
                    {weatherEmoji(d.weatherCode)}
                  </p>
                  <p className={`text-sm font-sans font-medium ${theme.title}`}>{d.maxC}°</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}